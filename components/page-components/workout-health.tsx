"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Dumbbell, 
  HeartPulse, 
  Activity, 
  Zap, 
  Plus, 
  Trash2, 
  Edit, 
  Target,
  Flame,
  Trophy,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

type WorkoutDay = {
  id?: string;
  day: number;
  categories: string[];
};

type Exercise = {
  id?: string;
  name: string;
  category: string;
  body_part: string;
  equipment: string;
  instructions: string;
};

const categoryConfig: Record<string, { icon: JSX.Element; color: string; gradient: string }> = {
  chest: { 
    icon: <Target className="w-5 h-5" />, 
    color: "text-pink-400",
    gradient: "from-pink-500 to-rose-500"
  },
  arms: { 
    icon: <Dumbbell className="w-5 h-5" />, 
    color: "text-yellow-400",
    gradient: "from-yellow-500 to-orange-500"
  },
  back: { 
    icon: <Activity className="w-5 h-5" />, 
    color: "text-blue-400",
    gradient: "from-blue-500 to-cyan-500"
  },
  shoulders: { 
    icon: <HeartPulse className="w-5 h-5" />, 
    color: "text-green-400",
    gradient: "from-green-500 to-emerald-500"
  },
  abs: { 
    icon: <Flame className="w-5 h-5" />, 
    color: "text-purple-400",
    gradient: "from-purple-500 to-indigo-500"
  },
  legs: { 
    icon: <Zap className="w-5 h-5" />, 
    color: "text-orange-400",
    gradient: "from-orange-500 to-red-500"
  },
};

export default function Workout() {
  const [workoutDays, setWorkoutDays] = useState<WorkoutDay[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Record<string, Exercise[]>>({});
  const [activeDay, setActiveDay] = useState<number>(1);
  const [editingDay, setEditingDay] = useState<WorkoutDay | null>(null);
  const [newDayDialog, setNewDayDialog] = useState(false);
  const [newDayCategories, setNewDayCategories] = useState<string[]>([]);
  const [exerciseDialog, setExerciseDialog] = useState<{ open: boolean; exercise?: Exercise }>({ open: false });
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Load exercises
  async function exercisesData() {
    try {
      const result = await supabase
        .from("exercises")
        .select("*");
      
      const { data, error } = result as any;
      
      if (error) {
        console.error("Error loading exercises:", error);
        // Use mock data for demo
        const mockExercises: Exercise[] = [
          {
            id: "1",
            name: "Bench Press",
            category: "chest",
            body_part: "Chest",
            equipment: "Barbell",
            instructions: "Lie on bench, grip bar, lower to chest, press up"
          },
          {
            id: "2", 
            name: "Bicep Curls",
            category: "arms",
            body_part: "Arms",
            equipment: "Dumbbells",
            instructions: "Hold weights, curl up keeping elbows stationary"
          }
        ];
        
        const grouped = mockExercises.reduce<Record<string, Exercise[]>>((acc, exercise) => {
          (acc[exercise.category] ||= []).push(exercise);
          return acc;
        }, {});
        setFilteredExercises(grouped);
        return;
      }
      
      if (!data?.length) return;
      const grouped = (data as Exercise[]).reduce((acc: Record<string, Exercise[]>, exercise: Exercise) => {
        (acc[exercise.category] ||= []).push(exercise);
        return acc;
      }, {});
      setFilteredExercises(grouped);
    } catch (err) {
      console.error("Error loading exercises:", err);
    }
  }

  // Load workout days
  async function fetchWorkoutDays() {
    try {
      const result = await supabase
        .from("workout_days")
        .select("*")
        .order("day", { ascending: true });

      const { data, error } = result as any;

      if (error) {
        console.error("Error loading workout days:", error);
        // Use mock data for demo
        const mockDays: WorkoutDay[] = [
          { id: "1", day: 1, categories: ["chest", "arms"] },
          { id: "2", day: 2, categories: ["back", "shoulders"] },
          { id: "3", day: 3, categories: ["legs", "abs"] }
        ];
        setWorkoutDays(mockDays);
        setActiveDay(1);
        return;
      }
      
      setWorkoutDays(data || []);
      if (data?.length) setActiveDay(data[0].day);
    } catch (err) {
      // Use mock data for demo
      const mockDays: WorkoutDay[] = [
        { id: "1", day: 1, categories: ["chest", "arms"] },
        { id: "2", day: 2, categories: ["back", "shoulders"] },
        { id: "3", day: 3, categories: ["legs", "abs"] }
      ];
      setWorkoutDays(mockDays);
      setActiveDay(1);
    }
  }

  useEffect(() => {
    exercisesData();
    fetchWorkoutDays();
  }, []);

  // --- WorkoutDays CRUD ---
  const { user } = useAuth();
  async function addDay(newCategories: string[] = []) {
    try {
      const existingDays = workoutDays.map(d => d.day);
      const newDayNumber = [1, 2, 3, 4, 5, 6, 7].find(d => !existingDays.includes(d));
      if (!newDayNumber) return alert("Maximum 7 days allowed");
      
      const { data, error } = await supabase
        .from("workout_days")
        .insert({ day: newDayNumber, categories: newCategories, user_id: user?.id })
        .select("*")
        .single();
      
      if (error) {
        console.error("Error adding day:", error);
        // Fallback for demo
        const newDay: WorkoutDay = { 
          id: Date.now().toString(), 
          day: newDayNumber, 
          categories: newCategories 
        };
        setWorkoutDays(prev => [...prev, newDay]);
        setActiveDay(newDay.day);
        return;
      }
      
      setWorkoutDays(prev => [...prev, data]);
      setActiveDay(data.day);
    } catch (err) {
      console.error("Error adding day:", err);
    }
  }

  async function updateDayCategories(dayId: string, categories: string[]) {
    const { data, error } = await supabase
      .from("workout_days")
      .update({ categories })
      .eq("id", dayId)
      .select("*");
    
    if (error) {
      console.error(error);
      // Fallback for demo
      setWorkoutDays(workoutDays.map(d => (d.id === dayId ? { ...d, categories } : d)));
      setEditingDay(null);
      return;
    }
    
    setWorkoutDays(workoutDays.map(d => (d.id === dayId ? data[0] : d)));
    setEditingDay(null);
  }

  async function deleteDay(dayId: string) {
    const { error } = await supabase.from("workout_days").delete().eq("id", dayId);
    
    if (error) {
      console.error(error);
      // Fallback for demo
      setWorkoutDays(workoutDays.filter(d => d.id !== dayId));
      if (workoutDays.length > 1) setActiveDay(workoutDays[0].day);
      return;
    }
    
    setWorkoutDays(workoutDays.filter(d => d.id !== dayId));
    if (activeDay && workoutDays.length > 0) setActiveDay(workoutDays[0].day);
  }

  // --- Exercises CRUD ---
  async function saveExercise(ex: Exercise) {
    if (!ex.id) {
      const result = await supabase.from("exercises").insert(ex).select("*");
      const { data, error } = result as any;
      if (error) {
        console.error(error);
        // Fallback for demo
        exercisesData();
        setExerciseDialog({ open: false });
        return;
      }
    } else {
      const result = await supabase.from("exercises").update(ex).eq("id", ex.id).select("*");
      const { data, error } = result as any;
      if (error) {
        console.error(error);
        // Fallback for demo
        exercisesData();
        setExerciseDialog({ open: false });
        return;
      }
    }
    exercisesData();
    setExerciseDialog({ open: false });
  }

  async function deleteExercise(exId: string) {
    const { error } = await supabase.from("exercises").delete().eq("id", exId);
    if (error) {
      console.error(error);
      // Fallback for demo
      exercisesData();
      return;
    }
    exercisesData();
  }

  const activeWorkoutDay = workoutDays.find(d => d.day === activeDay);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
      {/* Background Effects */}
      <div className="fixed inset-0 opacity-30">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-[hsl(var(--fitness-purple))] rounded-full mix-blend-multiply filter blur-3xl animate-blob" />
        <div className="absolute top-0 -right-4 w-72 h-72 bg-[hsl(var(--fitness-blue))] rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-[hsl(var(--fitness-pink))] rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
      </div>

      {/* Left Sidebar */}
      <aside className="relative w-52 glass-morphism p-4 flex flex-col gap-4 border-r border-white/10">
        <div>
          <h2 className="text-xl font-bold mb-1 text-gradient flex items-center gap-1">
            <Trophy className="w-5 h-5 text-[hsl(var(--fitness-yellow))]" />
            Workout
          </h2>
          <p className="text-xs text-muted-foreground">Track fitness</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          <Button
            onClick={() => setNewDayDialog(true)}
            variant="default"
            className="w-full text-xs text-slate-200 py-2 bg-gradient-mesh hover:bg-slate-800/30 transition-colors"
          disabled={workoutDays.length >= 7}
          >
            <Plus className="w-3 h-3" /> Add Day
          </Button>
          <Button
            onClick={() => setExerciseDialog({ open: true })}
           
            className="w-full text-xs py-2 text-slate-200 bg-gradient-mesh hover:bg-slate-800/30 transition-colors"
          >
            <Sparkles className="w-3 h-3" /> Add Exercise
          </Button>
        </div>

        {/* Days List */}
        <div className="flex-1 overflow-y-auto space-y-3">
          <AnimatePresence>
            {workoutDays.map(day => (
              <motion.div
                key={day.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-2"
              >
                <div className={cn(
                  "group relative rounded-xl transition-all duration-300",
                  activeDay === day.day && "bg-white/10"
                )}>
                  <Button
                    variant={activeDay === day.day ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-between font-semibold",
                      activeDay === day.day && "shadow-lg"
                    )}
                    onClick={() => { setActiveDay(day.day); setActiveCategory(null); }}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-lg">Day {day.day}</span>
                      {activeDay === day.day && <ChevronRight className="w-4 h-4" />}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-7 w-7"
                        onClick={(e) => { e.stopPropagation(); setEditingDay(day); }}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost"
                        className="h-7 w-7" 
                        onClick={(e) => { e.stopPropagation(); day.id && deleteDay(day.id); }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </Button>

                  {/* Categories under active day */}
                  {activeDay === day.day && day.categories.length > 0 && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className="pl-4 pr-2 pb-2 pt-1 space-y-2"
                    >
                      {day.categories.map((cat, idx) => {
                        const config = categoryConfig[cat.toLowerCase()] || categoryConfig.chest;
                        return (
                          <Button
                            key={idx}
                            size="sm"
                            variant={activeCategory === cat ? "default" : "ghost"}
                            className={cn(
                              "w-full justify-start gap-2 font-medium hover-lift",
                              activeCategory === cat && "animate-slide-in"
                            )}
                            onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}
                          >
                            <span className={config.color}>{config.icon}</span>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                          </Button>
                        );
                      })}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="relative flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">
              {activeCategory ? (
                <span className="text-gradient">
                  {activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Exercises
                </span>
              ) : activeWorkoutDay ? (
                <span className="text-gradient">Day {activeWorkoutDay.day} Overview</span>
              ) : (
                <span className="text-gradient">Select a Workout</span>
              )}
            </h1>
            <p className="text-muted-foreground">
              {activeCategory 
                ? `${filteredExercises[activeCategory]?.length || 0} exercises available`
                : activeWorkoutDay 
                ? `${activeWorkoutDay.categories.length} muscle groups targeted`
                : "Choose a day to get started"}
            </p>
          </div>

          {/* Exercise Grid */}
          {activeCategory && filteredExercises[activeCategory]?.length ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              <AnimatePresence>
                {filteredExercises[activeCategory].map((ex, i) => (
                  <motion.div
                    key={ex.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -4 }}
                    className="h-full"
                  >
                    <Card className="h-full relative overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 hover:border-primary/30 transition-all duration-300 group">
                      {/* Gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      <CardHeader className="relative pb-2">
                        <div className="flex justify-between items-start gap-2">
                          <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors flex-1 line-clamp-2">
                            {ex.name}
                          </CardTitle>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6 hover:bg-white/10"
                              onClick={() => setExerciseDialog({ open: true, exercise: ex })}
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6 hover:bg-white/10"
                              onClick={() => ex.id && deleteExercise(ex.id)}
                            >
                              <Trash2 className="w-3 h-3 text-red-400" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="relative space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-start gap-2">
                            <Zap className="w-4 h-4 text-[hsl(var(--fitness-yellow))] shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <span className="text-xs text-muted-foreground">Equipment</span>
                              <p className="text-sm font-medium truncate">{ex.equipment}</p>
                            </div>
                          </div>
                          
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-xs text-muted-foreground mb-1">Instructions</p>
                            <p className="text-sm line-clamp-3 text-foreground/90">
                              {ex.instructions}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <Badge variant="default" className="bg-gradient-to-r from-primary/20 to-primary/10 border-primary/20">
                            {ex.body_part}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : activeCategory ? (
            <div className="flex flex-col items-center justify-center h-64 glass-morphism rounded-2xl border border-white/10">
              <Dumbbell className="w-16 h-16 text-muted-foreground mb-4" />
              <p className="text-xl text-muted-foreground">No exercises found for {activeCategory}</p>
              <Button 
                variant="default" 
                className="mt-4"
                onClick={() => setExerciseDialog({ open: true })}
              >
                Add First Exercise
              </Button>
            </div>
          ) : activeWorkoutDay ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeWorkoutDay.categories.map((cat, idx) => {
                const config = categoryConfig[cat.toLowerCase()] || categoryConfig.chest;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card 
                      className="glass-morphism border-white/10 hover:border-primary/50 transition-all cursor-pointer hover-lift"
                      onClick={() => setActiveCategory(cat)}
                    >
                      <CardContent className="p-6 text-center">
                        <div className={cn("mx-auto w-16 h-16 rounded-full bg-gradient-to-r mb-4 flex items-center justify-center", config.gradient)}>
                          {config.icon}
                        </div>
                        <h3 className="text-xl font-bold mb-2">{cat.charAt(0).toUpperCase() + cat.slice(1)}</h3>
                        <p className="text-sm text-muted-foreground">
                          {filteredExercises[cat]?.length || 0} exercises
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64">
              <Trophy className="w-16 h-16 text-muted-foreground mb-4" />
              <p className="text-xl text-muted-foreground">Select a workout day to begin</p>
            </div>
          )}
        </div>
      </main>

      {/* Dialogs */}
      {newDayDialog && (
        <Dialog open={true} onOpenChange={() => setNewDayDialog(false)}>
          <DialogContent className="glass-morphism border-white/10 text-foreground">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gradient">Add New Workout Day</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Muscle Groups (comma separated)</Label>
                <Input
                  placeholder="chest, arms, back"
                  className="bg-white/5 border-white/10 focus:border-primary"
                  value={newDayCategories.join(", ")}
                  onChange={(e) => setNewDayCategories(e.target.value.split(",").map(c => c.trim()))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setNewDayDialog(false)}>Cancel</Button>
              <Button
                variant="default"
                onClick={async () => {
                  await addDay(newDayCategories);
                  setNewDayCategories([]);
                  setNewDayDialog(false);
                }}
              >
                Create Day
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {editingDay && (
        <Dialog open={true} onOpenChange={() => setEditingDay(null)}>
          <DialogContent className="glass-morphism border-white/10 text-foreground">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gradient">Edit Day {editingDay.day}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Muscle Groups (comma separated)</Label>
                <Input
                  className="bg-white/5 border-white/10 focus:border-primary"
                  value={editingDay.categories.join(", ")}
                  onChange={(e) =>
                    setEditingDay({ ...editingDay, categories: e.target.value.split(",").map(c => c.trim()) })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingDay(null)}>Cancel</Button>
              <Button 
                variant="default"
                onClick={() => editingDay?.id && updateDayCategories(editingDay.id, editingDay.categories)}
              >
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {exerciseDialog.open && (
        <Dialog open={true} onOpenChange={() => setExerciseDialog({ open: false })}>
          <DialogContent className="glass-morphism border-white/10 text-foreground max-w-2xl h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gradient">
                {exerciseDialog.exercise ? "Edit Exercise" : "Add New Exercise"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {["name", "category", "body_part", "equipment", "instructions"].map((field) => (
                <div key={field} className="space-y-2">
                  <Label className="text-sm font-medium capitalize">{field.replace("_", " ")}</Label>
                  {field === "instructions" ? (
                    <textarea
                      className="w-full min-h-[100px] px-3 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:outline-none resize-none"
                      value={(exerciseDialog.exercise as any)?.[field] || ""}
                      onChange={(e) =>
                        setExerciseDialog({
                          open: true,
                          exercise: { ...(exerciseDialog.exercise || {}), [field]: e.target.value } as Exercise,
                        })
                      }
                    />
                  ) : (
                    <Input
                      className="bg-white/5 border-white/10 focus:border-primary"
                      value={(exerciseDialog.exercise as any)?.[field] || ""}
                      onChange={(e) =>
                        setExerciseDialog({
                          open: true,
                          exercise: { ...(exerciseDialog.exercise || {}), [field]: e.target.value } as Exercise,
                        })
                      }
                    />
                  )}
                </div>
              ))}
            </div>
            <DialogFooter className="gap-2">
              {exerciseDialog.exercise?.id && (
                <Button
                  variant="destructive"
                  onClick={() => exerciseDialog.exercise?.id && deleteExercise(exerciseDialog.exercise.id)}
                >
                  Delete
                </Button>
              )}
              <Button variant="outline" onClick={() => setExerciseDialog({ open: false })}>Cancel</Button>
              <Button 
                variant="ghost"
                onClick={() => exerciseDialog.exercise && saveExercise(exerciseDialog.exercise)}
              >
                {exerciseDialog.exercise?.id ? "Save Changes" : "Create Exercise"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
