"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, 
  Calendar, 
  CheckCircle2, 
  DollarSign, 
  BookOpen, 
  Heart, 
  Plane, 
  BarChart3,
  Activity,
  Target,
  Users,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Star
} from "lucide-react";
import { dashboardApi } from "@/lib/data";

interface DashboardStats {
  todosCount: number;
  notesCount: number;
  expensesCount: number;
  healthCount: number;
  calendarCount: number;
  stocksCount: number;
  tripsCount: number;
  monthlyExpenses: number;
  upcomingEventsCount: number;
  pendingTodosCount: number;
}

interface RecentActivity {
  id: string;
  type: string;
  description: string;
  created_at: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    todosCount: 0,
    notesCount: 0,
    expensesCount: 0,
    healthCount: 0,
    calendarCount: 0,
    stocksCount: 0,
    tripsCount: 0,
    monthlyExpenses: 0,
    upcomingEventsCount: 0,
    pendingTodosCount: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, activityData] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getRecentActivity(),
      ]);
      setStats(statsData);
      setRecentActivity(activityData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'todo':
        return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case 'note':
        return <BookOpen className="h-4 w-4 text-blue-400" />;
      case 'expense':
        return <DollarSign className="h-4 w-4 text-orange-400" />;
      case 'health':
        return <Heart className="h-4 w-4 text-pink-400" />;
      default:
        return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'todo':
        return 'border-l-green-500 bg-green-900/20';
      case 'note':
        return 'border-l-blue-500 bg-blue-900/20';
      case 'expense':
        return 'border-l-orange-500 bg-orange-900/20';
      case 'health':
        return 'border-l-pink-500 bg-pink-900/20';
      default:
        return 'border-l-gray-500 bg-gray-900/20';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-display font-bold gradient-text">
          Welcome Back  👋
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Stay organized and track your progress across all areas of life.
        </p>
      </div>
  
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric Card */}
        <Card className="glass-card border-0 shadow-md hover:shadow-xl transition duration-300 hover:scale-[1.02]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-400">Total Tasks</p>
                <p className="text-3xl font-bold text-blue-300">{stats.todosCount}</p>
                <p className="text-xs text-blue-400">{stats.pendingTodosCount} pending</p>
              </div>
              <div className="p-3 bg-blue-900/30 rounded-full">
                <CheckCircle2 className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
  
        <Card className="glass-card border-0 shadow-md hover:shadow-xl transition duration-300 hover:scale-[1.02]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-400">Monthly Expenses</p>
                <p className="text-3xl font-bold text-green-300">₹{stats.monthlyExpenses.toLocaleString()}</p>
                <p className="text-xs text-green-400">{stats.expensesCount} transactions</p>
              </div>
              <div className="p-3 bg-green-900/30 rounded-full">
                <DollarSign className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
  
        <Card className="glass-card border-0 shadow-md hover:shadow-xl transition duration-300 hover:scale-[1.02]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-400">Upcoming Events</p>
                <p className="text-3xl font-bold text-purple-300">{stats.upcomingEventsCount}</p>
                <p className="text-xs text-purple-400">Next 7 days</p>
              </div>
              <div className="p-3 bg-purple-900/30 rounded-full">
                <Calendar className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
  
        <Card className="glass-card border-0 shadow-md hover:shadow-xl transition duration-300 hover:scale-[1.02]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-400">Health Records</p>
                <p className="text-3xl font-bold text-orange-300">{stats.healthCount}</p>
                <p className="text-xs text-orange-400">Fitness tracking</p>
              </div>
              <div className="p-3 bg-orange-900/30 rounded-full">
                <Heart className="h-6 w-6 text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
  
      {/* Quick Actions */}
      {/* <Card className="glass-card border-0 shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center text-muted-foreground">
            <Activity className="mr-2 h-4 w-4 text-primary" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="w-full rounded-xl shadow-sm hover:shadow-md transition">
              <CheckCircle2 className="mr-2 h-4 w-4 text-primary" />
              Add Task
            </Button>
            <Button variant="outline" className="w-full rounded-xl shadow-sm hover:shadow-md transition">
              <BookOpen className="mr-2 h-4 w-4 text-secondary" />
              New Note
            </Button>
            <Button variant="outline" className="w-full rounded-xl shadow-sm hover:shadow-md transition">
              <Calendar className="mr-2 h-4 w-4 text-accent" />
              Schedule Event
            </Button>
            <Button variant="outline" className="w-full rounded-xl shadow-sm hover:shadow-md transition">
              <DollarSign className="mr-2 h-4 w-4 text-success" />
              Log Expense
            </Button>
          </div>
        </CardContent>
      </Card> */}
  
      {/* Recent Activity */}
      <Card className="glass-card border-0 shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center text-muted-foreground">
            <Clock className="mr-2 h-4 w-4 text-warning" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div
                  key={activity.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg border transition hover:scale-[1.01] ${getActivityColor(activity.type)}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div>{getActivityIcon(activity.type)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(activity.created_at).toLocaleDateString()} · {new Date(activity.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs capitalize">{activity.type}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              <Activity className="h-10 w-10 mx-auto mb-2 opacity-60" />
              <p>No recent activity yet</p>
            </div>
          )}
        </CardContent>
      </Card>
  
      {/* Performance Insights */}
      <Card className="glass-card border-0 shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center text-muted-foreground">
            <Target className="mr-2 h-4 w-4 text-accent" />
            Performance Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Task Completion */}
            <div className="text-center">
              <div className="relative inline-flex items-center justify-center w-20 h-20 mb-4">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted" />
                  <circle
                    cx="40"
                    cy="40"
                    r="36"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={`${(stats.pendingTodosCount / Math.max(stats.todosCount, 1)) * 226} 226`}
                    className="text-primary transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-primary">
                    {stats.todosCount > 0 ? Math.round((stats.pendingTodosCount / stats.todosCount) * 100) : 0}%
                  </span>
                </div>
              </div>
              <h3 className="text-sm font-semibold">Task Completion</h3>
              <p className="text-xs text-muted-foreground">Keep going! You&apos;re doing great.</p>
            </div>
  
            {/* Monthly Budget */}
            <div className="text-center">
              <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-success">₹</span>
              </div>
              <h3 className="text-sm font-semibold">Monthly Budget</h3>
              <p className="text-xs text-muted-foreground">
                {stats.monthlyExpenses > 0 ? 'Track your spending' : 'Start budgeting today'}
              </p>
            </div>
  
            {/* Upcoming Events */}
            <div className="text-center">
              <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-sm font-semibold">Upcoming Events</h3>
              <p className="text-xs text-muted-foreground">
                {stats.upcomingEventsCount > 0 ? `${stats.upcomingEventsCount} events planned` : 'Plan your next event'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
  
}
