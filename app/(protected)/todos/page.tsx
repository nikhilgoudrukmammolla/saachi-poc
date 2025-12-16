"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Circle, CheckCircle2, Clock, Loader2, Play, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { todosApi } from "@/lib/data";
import type { Database } from "@/integrations/supabase/types";
import { motion } from "framer-motion";
import { useNotifications } from "@/hooks/useNotifications";

type TodosRow = Database["public"]["Tables"]["todos"]["Row"];

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Circle,
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200"
  },
  "in-progress": {
    label: "In Progress",
    icon: Clock,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200"
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200"
  }
};

export default function Todos() {
  const { toast } = useToast();
  const { notify } = useNotifications();
  const [todos, setTodos] = useState<TodosRow[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [priority, setPriority] = useState<string>("medium");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const data = await todosApi.getAll();
      setTodos(data);
    } catch (error) {
      console.error("Error fetching todos:", error);
      toast({
        title: "Error",
        description: "Failed to load todos. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (newTodo.trim() && !submitting) {
      try {
        setSubmitting(true);
        const todo = await todosApi.create({
          title: newTodo.trim(),
          priority,
          status: "pending",
          description: null,
          due_date: null,
        });
        setTodos([todo, ...todos]);
        setNewTodo("");
        toast({
          title: "Task added",
          description: "Your new task has been added to the list.",
        });
        notify.todo(todo.title);
      } catch (error) {
        console.error("Error adding todo:", error);
        toast({
          title: "Error",
          description: "Failed to add task. Please try again.",
          variant: "destructive",
        });
      } finally {
        setSubmitting(false);
      }
    }
  };

  const updateTodoStatus = async (id: string, newStatus: string) => {
    try {
      const updatedTodo = await todosApi.update(id, { status: newStatus });
      setTodos(todos.map(todo => 
        todo.id === id ? updatedTodo : todo
      ));
      
      const statusLabel = statusConfig[newStatus as keyof typeof statusConfig]?.label || newStatus;
      toast({
        title: "Status updated",
        description: `Task moved to ${statusLabel}`,
      });
    } catch (error) {
      console.error("Error updating todo status:", error);
      toast({
        title: "Error",
        description: "Failed to update task status. Please try again.",
        variant: "destructive",
      });
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      await todosApi.delete(id);
      setTodos(todos.filter(todo => todo.id !== id));
      toast({
        title: "Task deleted",
        description: "The task has been removed from your list.",
      });
    } catch (error) {
      console.error("Error deleting todo:", error);
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getPriorityColor = (priority: string | null) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getPriorityLabel = (priority: string | null) => {
    switch (priority) {
      case "high": return "High";
      case "medium": return "Medium";
      case "low": return "Low";
      default: return "Medium";
    }
  };

  const pendingTodos = todos.filter(todo => todo.status === "pending");
  const inProgressTodos = todos.filter(todo => todo.status === "in-progress");
  const completedTodos = todos.filter(todo => todo.status === "completed");

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading todos...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Add Task Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center bg-slate-900/60 backdrop-blur rounded-xl p-3 border border-border shadow-md">
        <Input
          placeholder="Add a new task..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && addTodo()}
          className="flex-1 text-sm border-border focus:border-primary"
          disabled={submitting}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="px-3 py-2 rounded-md border border-border focus:border-primary text-sm bg-slate-800"
          disabled={submitting}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <Button
          onClick={addTodo}
          disabled={submitting || !newTodo.trim()}
          className="px-4 text-sm bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg"
        >
          {submitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Plus className="mr-2 h-4 w-4" />
          )}
          Add
        </Button>
      </div>

      {/* Task Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Pending */}
        <Column
          title="Pending"
          icon={<Circle className="h-4 w-4 text-warning" />}
          tasks={pendingTodos}
          emptyText="No pending tasks"
          actions={(todo) => (
            <>
              <ActionButton
                onClick={() => updateTodoStatus(todo.id, "in-progress")}
                label="Start"
                icon={<Play className="h-3 w-3" />}
                variant="primary"
              />
              <ActionButton
                onClick={() => updateTodoStatus(todo.id, "completed")}
                label="Done"
                icon={<CheckCircle2 className="h-3 w-3" />}
                variant="success"
              />
            </>
          )}
          deleteTodo={deleteTodo}
          getPriorityColor={getPriorityColor}
          getPriorityLabel={getPriorityLabel}
        />

        {/* In Progress */}
        <Column
          title="In Progress"
          icon={<Clock className="h-4 w-4 text-primary" />}
          tasks={inProgressTodos}
          emptyText="No tasks in progress"
          actions={(todo) => (
            <>
              <ActionButton
                onClick={() => updateTodoStatus(todo.id, "pending")}
                label="Back"
                icon={<ArrowLeft className="h-3 w-3" />}
                variant="outline"
              />
              <ActionButton
                onClick={() => updateTodoStatus(todo.id, "completed")}
                label="Done"
                icon={<CheckCircle2 className="h-3 w-3" />}
                variant="success"
              />
            </>
          )}
          deleteTodo={deleteTodo}
          getPriorityColor={getPriorityColor}
          getPriorityLabel={getPriorityLabel}
        />

        {/* Completed */}
        <Column
          title="Completed"
          icon={<CheckCircle2 className="h-4 w-4 text-success" />}
          tasks={completedTodos}
          emptyText="No completed tasks"
          actions={(todo) => (
            <ActionButton
              onClick={() => updateTodoStatus(todo.id, "in-progress")}
              label="Reopen"
              icon={<ArrowLeft className="h-3 w-3" />}
              variant="outline"
            />
          )}
          deleteTodo={deleteTodo}
          getPriorityColor={getPriorityColor}
          getPriorityLabel={getPriorityLabel}
          completed
        />
      </div>
    </motion.div>
  );
}

/* --- Components --- */

function Column({
  title,
  icon,
  tasks,
  emptyText,
  actions,
  deleteTodo,
  getPriorityColor,
  getPriorityLabel,
  completed = false,
}) {
  return (
    <div className="space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground px-1">
        {icon}
        {title} <span className="opacity-60">({tasks.length})</span>
      </h3>
      <div className="space-y-3">
        {tasks.length > 0 ? (
          tasks.map((todo) => (
            <Card
              key={todo.id}
              className="rounded-xl bg-slate-900/60 border border-border hover:shadow-md transition"
            >
              <CardContent className="p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <h4
                    className={`text-sm font-medium ${
                      completed ? "line-through opacity-70" : ""
                    }`}
                  >
                    {todo.title}
                  </h4>
                  <Badge className={getPriorityColor(todo.priority)}>
                    {getPriorityLabel(todo.priority)}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">{actions(todo)}</div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTodo(todo.id)}
                    className="h-7 w-7 hover:bg-destructive/10 text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-center text-xs text-muted-foreground py-4">
            {emptyText}
          </p>
        )}
      </div>
    </div>
  );
}

function ActionButton({ onClick, label, icon, variant }) {
  const base =
    "px-2.5 py-1 text-xs rounded-full flex items-center gap-1 transition";
  const styles =
    variant === "primary"
      ? "bg-primary/90 text-white hover:bg-primary"
      : variant === "success"
      ? "bg-success/90 text-white hover:bg-success"
      : "border border-border text-muted-foreground hover:bg-slate-800";

  return (
    <Button onClick={onClick} className={`${base} ${styles}`}>
      {icon}
      {label}
    </Button>
  );
}
  
