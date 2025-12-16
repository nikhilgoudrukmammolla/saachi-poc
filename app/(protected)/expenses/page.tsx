"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Wallet, TrendingUp, TrendingDown, Plus, Trash2, Edit, Loader2, MoreHorizontal, EllipsisVertical, ArrowBigDown, ArrowBigDownDash, Filter } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { expensesApi } from "@/lib/data";
import { format } from "date-fns";
import type { Database } from "@/integrations/supabase/types";
import { Accordion } from "@radix-ui/react-accordion";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useNotifications } from "@/hooks/useNotifications";

type ExpensesRow = Database["public"]["Tables"]["expenses"]["Row"];

export default function Expenses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { notify } = useNotifications();
  const [expenses, setExpenses] = useState<ExpensesRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpensesRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sortCategory, setSortCategory] = useState<string>("all");
  
  // Form state
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState("");

  // Fetch expenses
  const fetchExpenses = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const data = await expensesApi.getAll();
      setExpenses(data);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      toast({
        title: "Error fetching expenses",
        description: "Failed to load expenses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [user]);

  // Get filtered and sorted expenses
  const getFilteredExpenses = () => {
    let filtered = expenses;
    
    if (sortCategory !== "all") {
      filtered = expenses.filter(expense => expense.category === sortCategory);
    }
    
    // Sort by date (most recent first)
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  // Add or update expense
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || submitting) return;

    try {
      setSubmitting(true);
      const expenseData = {
        amount: parseFloat(amount),
        category,
        description: description || null,
        date,
        payment_method: paymentMethod || null,
      };

      if (editingExpense) {
        await expensesApi.update(editingExpense.id, expenseData);
        toast({
          title: "Expense updated",
          description: "Your expense has been updated successfully.",
        });
        setEditingExpense(null);
      } else {
        await expensesApi.create(expenseData);
        toast({
          title: "Expense added",
          description: "Your expense has been added successfully.",
        });
        notify.expense(`₹${expenseData.amount.toFixed(2)} ${expenseData.category}`);
      }

      // Reset form
      setAmount("");
      setCategory("");
      setDescription("");
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod("");
      setIsDialogOpen(false);
      fetchExpenses();
    } catch (error) {
      console.error("Error saving expense:", error);
      toast({
        title: "Error",
        description: "Failed to save expense. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Delete expense
  const handleDelete = async (id: string) => {
    try {
      await expensesApi.delete(id);
      toast({
        title: "Expense deleted",
        description: "Your expense has been deleted successfully.",
      });
      fetchExpenses();
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast({
        title: "Error",
        description: "Failed to delete expense. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Edit expense
  const handleEdit = (expense: ExpensesRow) => {
    setEditingExpense(expense);
    setAmount(expense.amount.toString());
    setCategory(expense.category);
    setDescription(expense.description || "");
    setDate(expense.date);
    setPaymentMethod(expense.payment_method || "");
    setIsDialogOpen(true);
  };

  // Calculate stats
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
  });
  const monthlyTotal = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);
  
  const highestCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold gradient-text">Expenses</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingExpense(null);
              setAmount("");
              setCategory("");
              setDescription("");
              setDate(new Date().toISOString().split('T')[0]);
              setPaymentMethod("");
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingExpense ? "Edit" : "Add"} Expense</DialogTitle>
              <DialogDescription>
                {editingExpense ? "Update your" : "Add a new"} expense to track your spending
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={category} onValueChange={setCategory} required disabled={submitting}>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Food">Food</SelectItem>
                      <SelectItem value="Shopping">Shopping</SelectItem>
                      <SelectItem value="Transport">Transport</SelectItem>
                      <SelectItem value="Bills">Bills</SelectItem>
                      <SelectItem value="Entertainment">Entertainment</SelectItem>
                      <SelectItem value="Health">Health</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What did you spend on?"
                  disabled={submitting}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payment">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod} disabled={submitting}>
                    <SelectTrigger id="payment">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Credit Card">Credit Card</SelectItem>
                      <SelectItem value="Debit Card">Debit Card</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="Net Banking">Net Banking</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingExpense ? "Updating..." : "Adding..."}
                  </>
                ) : (
                  `${editingExpense ? "Update" : "Add"} Expense`
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Wallet className="mr-2 h-4 w-4"/>
              Total Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyTotal.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-4 w-4 text-destructive"/>
              Highest
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {highestCategory ? `₹${highestCategory[1].toFixed(2)}` : "₹0"}
            </div>
            <p className="text-xs text-muted-foreground">
              {highestCategory ? highestCategory[0] : "No expenses"}
            </p>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingDown className="mr-2 h-4 w-4 text-success"/>
              All Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalSpent.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Total expenses</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Recent Expenses</CardTitle>
            <div className="ml-4 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground mr-2">Sort by:</span>
              </div>
              <Button
                variant={sortCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("all")}
              >
                All
              </Button>
              <Button
                variant={sortCategory === "Shopping" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("Shopping")}
              >
                Shopping
              </Button>
              <Button
                variant={sortCategory === "Food" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("Food")}
              >
                Food
              </Button>
              <Button
                variant={sortCategory === "Transport" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("Transport")}
              >
                Transport
              </Button>
              <Button
                variant={sortCategory === "Bills" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("Bills")}
              >
                Bills
              </Button>
              <Button
                variant={sortCategory === "Entertainment" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("Entertainment")}
              >
                Entertainment
              </Button>
              <Button
                variant={sortCategory === "Health" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("Health")}
              >
                Health
              </Button>
              <Button
                variant={sortCategory === "Other" ? "default" : "outline"}
                size="sm"
                onClick={() => setSortCategory("Other")}
              >
                Other
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Loading expenses...</p>
              </div>
            </div>
          ) : getFilteredExpenses().length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {sortCategory === "all" ? "No expenses yet. Add your first expense!" : `No ${sortCategory.toLowerCase()} expenses found.`}
            </p>
          ) : (
            <div>
              {sortCategory !== "all" && (
                <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Showing {getFilteredExpenses().length} {sortCategory.toLowerCase()} expense{getFilteredExpenses().length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {getFilteredExpenses().slice(0, 10).map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell>{format(new Date(expense.date), "MMM dd, yyyy")}</TableCell>
                    <TableCell>{expense.category}</TableCell>
                    <TableCell>{expense.description || "-"}</TableCell>
                    <TableCell>{expense.payment_method || "-"}</TableCell>
                    <TableCell className="text-right font-medium">
                      ₹{expense.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(expense)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(expense.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}