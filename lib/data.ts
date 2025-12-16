import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];
type TodosRow = Tables["todos"]["Row"];
type TodosInsert = Tables["todos"]["Insert"];
type TodosUpdate = Tables["todos"]["Update"];

type NotesRow = Tables["notes"]["Row"];
type NotesInsert = Tables["notes"]["Insert"];
type NotesUpdate = Tables["notes"]["Update"];

type ExpensesRow = Tables["expenses"]["Row"];
type ExpensesInsert = Tables["expenses"]["Insert"];
type ExpensesUpdate = Tables["expenses"]["Update"];

type HealthRow = Tables["health_fitness"]["Row"];
type HealthInsert = Tables["health_fitness"]["Insert"];
type HealthUpdate = Tables["health_fitness"]["Update"];

type FitnessProfileRow = Tables["fitness_profiles"]["Row"];
type FitnessProfileInsert = Tables["fitness_profiles"]["Insert"];
type FitnessProfileUpdate = Tables["fitness_profiles"]["Update"];

type WorkoutPlanRow = Tables["workout_plans"]["Row"];
type WorkoutPlanInsert = Tables["workout_plans"]["Insert"];
type WorkoutPlanUpdate = Tables["workout_plans"]["Update"];

type WorkoutDayRow = Tables["workout_days"]["Row"];
type WorkoutDayInsert = Tables["workout_days"]["Insert"];
type WorkoutDayUpdate = Tables["workout_days"]["Update"];

type ExerciseRow = Tables["exercises"]["Row"];
type ExerciseInsert = Tables["exercises"]["Insert"];
type ExerciseUpdate = Tables["exercises"]["Update"];

type DietLogRow = Tables["diet_logs"]["Row"];
type DietLogInsert = Tables["diet_logs"]["Insert"];
type DietLogUpdate = Tables["diet_logs"]["Update"];

type WaterLogRow = Tables["water_logs"]["Row"];
type WaterLogInsert = Tables["water_logs"]["Insert"];
type WaterLogUpdate = Tables["water_logs"]["Update"];

type CalorieGoalRow = Tables["calorie_goals"]["Row"];
type CalorieGoalInsert = Tables["calorie_goals"]["Insert"];
type CalorieGoalUpdate = Tables["calorie_goals"]["Update"];

type CalendarRow = Tables["calendar_events"]["Row"];
type CalendarInsert = Tables["calendar_events"]["Insert"];
type CalendarUpdate = Tables["calendar_events"]["Update"];

type StocksRow = Tables["stock_predictions"]["Row"];
type StocksInsert = Tables["stock_predictions"]["Insert"];
type StocksUpdate = Tables["stock_predictions"]["Update"];

type TripsRow = Tables["trips"]["Row"];
type TripsInsert = Tables["trips"]["Insert"];
type TripsUpdate = Tables["trips"]["Update"];

// Helper function to get current user ID
const getCurrentUserId = async (): Promise<string> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");
  return user.id;
};

// ===== TODOS =====
export const todosApi = {
  // Get all todos for current user
  async getAll(): Promise<TodosRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get todos by status
  async getByStatus(status: string): Promise<TodosRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", userId)
      .eq("status", status)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new todo
  async create(todo: Omit<TodosInsert, "user_id" | "created_at" | "updated_at">): Promise<TodosRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("todos")
      .insert({
        ...todo,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update todo
  async update(id: string, updates: Omit<TodosUpdate, "user_id" | "updated_at">): Promise<TodosRow> {
    const { data, error } = await supabase
      .from("todos")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete todo
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  },

  // Toggle todo completion
  async toggleStatus(id: string, currentStatus: string): Promise<TodosRow> {
    const newStatus = currentStatus === "completed" ? "pending" : "completed";
    return this.update(id, { status: newStatus });
  }
};

// ===== NOTES =====
export const notesApi = {
  // Get all notes for current user
  async getAll(): Promise<NotesRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get notes by category
  async getByCategory(category: string): Promise<NotesRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", userId)
      .eq("category", category)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Search notes
  async search(query: string): Promise<NotesRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", userId)
      .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new note
  async create(note: Omit<NotesInsert, "user_id" | "created_at" | "updated_at">): Promise<NotesRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("notes")
      .insert({
        ...note,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update note
  async update(id: string, updates: Omit<NotesUpdate, "user_id" | "updated_at">): Promise<NotesRow> {
    const { data, error } = await supabase
      .from("notes")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete note
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== EXPENSES =====
export const expensesApi = {
  // Get all expenses for current user
  async getAll(): Promise<ExpensesRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get expenses by category
  async getByCategory(category: string): Promise<ExpensesRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("user_id", userId)
      .eq("category", category)
      .order("date", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get expenses by date range
  async getByDateRange(startDate: string, endDate: string): Promise<ExpensesRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("user_id", userId)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Create new expense
  async create(expense: Omit<ExpensesInsert, "user_id" | "created_at" | "updated_at">): Promise<ExpensesRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("expenses")
      .insert({
        ...expense,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update expense
  async update(id: string, updates: Omit<ExpensesUpdate, "user_id" | "updated_at">): Promise<ExpensesRow> {
    const { data, error } = await supabase
      .from("expenses")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete expense
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  },

  // Get total expenses by month
  async getMonthlyTotal(year: number, month: number): Promise<number> {
    const userId = await getCurrentUserId();
    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
    const endDate = `${year}-${month.toString().padStart(2, '0')}-31`;
    
    const { data, error } = await supabase
      .from("expenses")
      .select("amount")
      .eq("user_id", userId)
      .gte("date", startDate)
      .lte("date", endDate);
    
    if (error) throw error;
    return data?.reduce((sum, item) => sum + item.amount, 0) || 0;
  }
};

// ===== HEALTH & FITNESS =====
export const healthApi = {
  // Get all health records for current user
  async getAll(): Promise<HealthRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("health_fitness")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get latest health record
  async getLatest(): Promise<HealthRow | null> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("health_fitness")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // Create new health record
  async create(health: Omit<HealthInsert, "user_id" | "created_at" | "updated_at">): Promise<HealthRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("health_fitness")
      .insert({
        ...health,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update health record
  async update(id: string, updates: Omit<HealthUpdate, "user_id" | "updated_at">): Promise<HealthRow> {
    const { data, error } = await supabase
      .from("health_fitness")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete health record
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("health_fitness")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== CALENDAR EVENTS =====
export const calendarApi = {
  // Get all events for current user
  async getAll(): Promise<CalendarRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("calendar_events")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Get events by date
  async getByDate(date: string): Promise<CalendarRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("calendar_events")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .order("time", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Get upcoming events
  async getUpcoming(days: number = 7): Promise<CalendarRow[]> {
    const userId = await getCurrentUserId();
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from("calendar_events")
      .select("*")
      .eq("user_id", userId)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: true })
      .order("time", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Create new event
  async create(event: Omit<CalendarInsert, "user_id" | "created_at" | "updated_at">): Promise<CalendarRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("calendar_events")
      .insert({
        ...event,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update event
  async update(id: string, updates: Omit<CalendarUpdate, "user_id" | "updated_at">): Promise<CalendarRow> {
    const { data, error } = await supabase
      .from("calendar_events")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete event
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("calendar_events")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== STOCK PREDICTIONS =====
export const stocksApi = {
  // Get all stock predictions for current user
  async getAll(): Promise<StocksRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("stock_predictions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get stocks by status
async getByStatus(status: string): Promise<StocksRow[]> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("stock_predictions")
    .select("*")
    // .eq("user_id", userId)
    // .eq("status", status)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as StocksRow[]) || [];
},


  // Create new stock prediction
  async create(stock: Omit<StocksInsert, "user_id" | "created_at" | "updated_at">): Promise<StocksRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("stock_predictions")
      .insert({
        ...stock,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update stock prediction
  async update(id: string, updates: Omit<StocksUpdate, "user_id" | "updated_at">): Promise<StocksRow> {
    const { data, error } = await supabase
      .from("stock_predictions")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete stock prediction
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("stock_predictions")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== TRIPS =====
export const tripsApi = {
  // Get all trips for current user
  async getAll(): Promise<TripsRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("trips")
      .select("*, coordinates")
      .eq("user_id", userId)
      .order("start_date", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Get trips by status
  async getByStatus(status: string): Promise<TripsRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("trips")
      .select("*, coordinates")
      .eq("user_id", userId)
      .eq("status", status)
      .order("start_date", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Get upcoming trips
  async getUpcoming(): Promise<TripsRow[]> {
    const userId = await getCurrentUserId();
    const today = new Date().toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from("trips")
      .select("*, coordinates")
      .eq("user_id", userId)
      .gte("start_date", today)
      .order("start_date", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Create new trip
  async create(trip: Omit<TripsInsert, "user_id" | "created_at" | "updated_at">): Promise<TripsRow> {
    const userId = await getCurrentUserId();
    
    // Map frontend fields to database fields
    const tripData = {
      destination: trip.destination,
      start_date: trip.start_date,
      end_date: trip.end_date,
      budget: trip.budget,
      notes: trip.notes,
      status: trip.status,
      coordinates: trip.coordinates || null, // Add coordinates field
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    const { data, error } = await supabase
      .from("trips")
      .insert(tripData)
      .select("*, coordinates")
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update trip
  async update(id: string, updates: Omit<TripsUpdate, "user_id" | "updated_at">): Promise<TripsRow> {
    // Map frontend fields to database fields
    const updateData = {
      destination: updates.destination,
      start_date: updates.start_date,
      end_date: updates.end_date,
      budget: updates.budget,
      notes: updates.notes,
      status: updates.status,
      coordinates: updates.coordinates || null, // Add coordinates field
      updated_at: new Date().toISOString(),
    };
    
    const { data, error } = await supabase
      .from("trips")
      .update(updateData)
      .eq("id", id)
      .select("*, coordinates")
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete trip
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("trips")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== DASHBOARD STATS =====
export const dashboardApi = {
  // Get dashboard statistics
async getStats() {
  try {
    const userId = await getCurrentUserId();

    // Get counts for different modules
    const [todos, notes, expenses, health, calendar, stocks, trips] = await Promise.all([
      supabase.from("todos").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("notes").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("expenses").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("health_fitness").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("calendar_events").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("stock_predictions").select("id", { count: "exact" }).eq("user_id", userId),
      supabase.from("trips").select("id", { count: "exact" }).eq("user_id", userId),
    ]);

    // --- Fix for monthly expenses ---
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth(); // 0-indexed

    // Get the last day of this month
    const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();

    const startDate = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`;
    const endDate = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${lastDay}`;

    const { data: expensesData, error: expensesError } = await supabase
      .from("expenses")
      .select("amount")
      .eq("user_id", userId)
      .gte("date", startDate)
      .lte("date", endDate);

    if (expensesError) throw expensesError;

    const monthlyExpenses = expensesData?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;

    // Get upcoming events count
    const upcomingEvents = await calendarApi.getUpcoming(7);

    // Get pending todos count
    const pendingTodos = await todosApi.getByStatus("pending");

    return {
      todosCount: todos.count || 0,
      notesCount: notes.count || 0,
      expensesCount: expenses.count || 0,
      healthCount: health.count || 0,
      calendarCount: calendar.count || 0,
      stocksCount: stocks.count || 0,
      tripsCount: trips.count || 0,
      monthlyExpenses,
      upcomingEventsCount: upcomingEvents.length,
      pendingTodosCount: pendingTodos.length,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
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
    };
  }
},


  // Get recent activity
  async getRecentActivity() {
    try {
      const userId = await getCurrentUserId();
      const limit = 10;

      // Get recent items from different tables
      const [recentTodos, recentNotes, recentExpenses, recentHealth] = await Promise.all([
        supabase
          .from("todos")
          .select("id, title, created_at, status")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(limit),
        supabase
          .from("notes")
          .select("id, title, created_at, category")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(limit),
        supabase
          .from("expenses")
          .select("id, amount, category, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(limit),
        supabase
          .from("health_fitness")
          .select("id, weight, exercise_type, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(limit),
      ]);

      // Combine and sort by creation date
      const allActivities = [
        ...(recentTodos.data || []).map(item => ({
          ...item,
          type: 'todo',
          description: `Task: ${item.title}`,
        })),
        ...(recentNotes.data || []).map(item => ({
          ...item,
          type: 'note',
          description: `Note: ${item.title}`,
        })),
        ...(recentExpenses.data || []).map(item => ({
          ...item,
          type: 'expense',
          description: `Expense: ₹${item.amount} - ${item.category}`,
        })),
        ...(recentHealth.data || []).map(item => ({
          ...item,
          type: 'health',
          description: `Health: ${item.exercise_type || 'Weight recorded'}`,
        })),
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      return allActivities.slice(0, limit);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      return [];
    }
  }
};

// ===== FITNESS PROFILES =====
export const fitnessProfileApi = {
  // Get fitness profile for current user
  async get(): Promise<FitnessProfileRow | null> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("fitness_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // Create or update fitness profile
  async upsert(profile: Omit<FitnessProfileInsert, "user_id" | "created_at" | "updated_at">): Promise<FitnessProfileRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("fitness_profiles")
      .upsert({
        ...profile,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// ===== WORKOUT PLANS =====
export const workoutPlanApi = {
  // Get all workout plans for current user
  async getAll(): Promise<WorkoutPlanRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("workout_plans")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get active workout plan
  async getActive(): Promise<WorkoutPlanRow | null> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("workout_plans")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // Create new workout plan
  async create(plan: Omit<WorkoutPlanInsert, "user_id" | "created_at" | "updated_at">): Promise<WorkoutPlanRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("workout_plans")
      .insert({
        ...plan,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update workout plan
  async update(id: string, updates: Omit<WorkoutPlanUpdate, "user_id" | "updated_at">): Promise<WorkoutPlanRow> {
    const { data, error } = await supabase
      .from("workout_plans")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete workout plan
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("workout_plans")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== WORKOUT DAYS =====


// ===== EXERCISES =====
export const exerciseApi = {
  async getAll(): Promise<ExerciseRow[]> {
    const userId= await getCurrentUserId()
    const { data, error } = await supabase
      .from("exercises")
      .select("*") 
      .order("name", { ascending: true });

    if (error) {
      console.error("getAll exercises error:", error);
      throw error;
    }
    return data ?? [];
  },

  async getByCategory(category: string): Promise<ExerciseRow[]> {
    // Trim + case-insensitive match
    const clean = category?.trim();
    const { data, error } = await supabase
      .from("exercises")
      .select("*")

      .ilike("category", clean); // e.g. "strength" or "%strength%"
      // .order("name", { ascending: true });

    if (error) {
      console.error("getByCategory error:", error);
      throw error;
    }
    return data ?? [];
  },

  // Handy search (name/body_part/equipment)
  async search(q: string): Promise<ExerciseRow[]> {
    const term = `%${q.trim()}%`;
    const { data, error } = await supabase
      .from("exercises")
      .select("*")
      .or(
        `name.ilike.${term},category.ilike.${term},body_part.ilike.${term},equipment.ilike.${term}`
      )
      .order("name", { ascending: true });

    if (error) {
      console.error("search exercises error:", error);
      throw error;
    }
    return data ?? [];
  },
};






// ===== DIET LOGS =====
export const dietLogApi = {
  // Get diet logs for current user
  async getAll(): Promise<DietLogRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("diet_logs")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get diet logs by date
  async getByDate(date: string): Promise<DietLogRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("diet_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .order("created_at", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Create diet log
  async create(log: Omit<DietLogInsert, "user_id" | "created_at" | "updated_at">): Promise<DietLogRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("diet_logs")
      .insert({
        ...log,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update diet log
  async update(id: string, updates: Omit<DietLogUpdate, "user_id" | "updated_at">): Promise<DietLogRow> {
    const { data, error } = await supabase
      .from("diet_logs")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete diet log
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("diet_logs")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== WATER LOGS =====
export const waterLogApi = {
  // Get water logs for current user
  async getAll(): Promise<WaterLogRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("water_logs")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get water logs by date
  async getByDate(date: string): Promise<WaterLogRow[]> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("water_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .order("created_at", { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Create water log
  async create(log: Omit<WaterLogInsert, "user_id" | "created_at" | "updated_at">): Promise<WaterLogRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("water_logs")
      .insert({
        ...log,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update water log
  async update(id: string, updates: Omit<WaterLogUpdate, "user_id" | "updated_at">): Promise<WaterLogRow> {
    const { data, error } = await supabase
      .from("water_logs")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete water log
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("water_logs")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  }
};

// ===== CALORIE GOALS =====
export const calorieGoalApi = {
  // Get calorie goals for current user
  async get(): Promise<CalorieGoalRow | null> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("calorie_goals")
      .select("*")
      .eq("user_id", userId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // Create or update calorie goals
  async upsert(goals: Omit<CalorieGoalInsert, "user_id" | "created_at" | "updated_at">): Promise<CalorieGoalRow> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from("calorie_goals")
      .upsert({
        ...goals,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};
