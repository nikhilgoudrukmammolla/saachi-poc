"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { Plus, Edit, Activity, Utensils, Droplets, Target, Calculator, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { exerciseApi } from '@/lib/data';
import Workout from '@/components/page-components/workout-health';
// Types for the new fitness system
type FitnessProfile = {
  id?: string;
  height: number | null;
  weight: number | null;
  age: number | null;
  gender: 'male' | 'female' | 'other' | null;
  target_weight: number | null;
  activity_level: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active' | null;
};

type WorkoutPlan = {
  id?: string;
  name: string;
  description: string;
  is_active: boolean;
};

type WorkoutDay = {
  id?: string;
  workout_plan_id: string;
  day_number: number;
  day_name: string;
  focus_areas: string[];
  notes: string;
};

type Exercise = {
  id?: string;
  name: string;
  category: string;
  body_part: string;
  equipment: string;
  instructions: string;
};

type WorkoutExercise = {
  id?: string;
  workout_day_id: string;
  exercise_id: string;
  sets: number;
  reps: number;
  weight: number | null;
  duration: number | null;
  rest_time: number;
  order_index: number;
};

type DietLog = {
  id?: string;
  date: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  food_name: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fiber: number | null;
  notes: string;
};

type WaterLog = {
  id?: string;
  date: string;
  amount_ml: number;
  time_of_day: string;
  notes: string;
};

type CalorieGoal = {
  id?: string;
  daily_calorie_target: number;
  daily_protein_target: number | null;
  daily_carbs_target: number | null;
  daily_fat_target: number | null;
  daily_water_target_ml: number;
};

export default function Health() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('metrics');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Health Metrics Tab
  const [fitnessProfile, setFitnessProfile] = useState<FitnessProfile>({
    height: null,
    weight: null,
    age: null,
    gender: null,
    target_weight: null,
    activity_level: null,
  });
  const [bmi, setBmi] = useState<number | null>(null);
  const [bmiStatus, setBmiStatus] = useState<string>('');

  // Workout Tracking Tab
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<WorkoutPlan | null>(null);
  const [workoutDays, setWorkoutDays] = useState<WorkoutDay[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>([]);

  // Diet & Water Tab
  const [dietLogs, setDietLogs] = useState<DietLog[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [calorieGoal, setCalorieGoal] = useState<CalorieGoal>({
    daily_calorie_target: 2000,
    daily_protein_target: 150,
    daily_carbs_target: 250,
    daily_fat_target: 67,
    daily_water_target_ml: 2000,
  });

  // Form states
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [showWorkoutDialog, setShowWorkoutDialog] = useState(false);
  const [showDietDialog, setShowDietDialog] = useState(false);
  const [showWaterDialog, setShowWaterDialog] = useState(false);
  const [exerciserawData, setExerciseRawData] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Record<string, any[]>>({});

  // Workout plan form state
  const [newWorkoutPlan, setNewWorkoutPlan] = useState({
    name: '',
    description: ''
  });

  // Diet form state
  const [dietForm, setDietForm] = useState({
    food_name: '',
    meal_type: 'breakfast' as 'breakfast' | 'lunch' | 'dinner' | 'snack',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    notes: ''
  });

  // Water form state
  const [waterForm, setWaterForm] = useState({
    amount_ml: '',
    time_of_day: '',
    notes: ''
  });
async function exercisesData() {
  try {
    const response = await exerciseApi.getAll();
    if (!response?.length) {
      console.warn("No exercises found.");
      setCategories([]);
      setFilteredExercises({});
      return;
    }

    const grouped = response.reduce<Record<string, any[]>>((acc, { category, body_part, equipment, instructions, name }) => {
      (acc[category] ||= []).push({ body_part, equipment, instructions, name });
      return acc;
    }, {});

    setCategories(Object.keys(grouped));
    setFilteredExercises(grouped);

    console.log("Grouped Exercises:", grouped);
  } catch (err) {
    console.error("Error loading exercises:", err);
  }
}




  

useEffect(() => {
 exercisesData();
  if (user) {
    loadData();
  }
}, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load exercises
      const { data: exercisesData, error: exercisesError } = await supabase
        .from('exercises')
        .select('*')
        .order('name');

      if (exercisesError) throw exercisesError;
      setExercises(exercisesData || []);

      // Load workout plans
      const { data: plansData, error: plansError } = await supabase
        .from('workout_plans')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (plansError) throw plansError;
      setWorkoutPlans(plansData || []);

      // Load fitness profile
      const { data: profileData, error: profileError } = await supabase
        .from('fitness_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (profileData) {
        setFitnessProfile(profileData as FitnessProfile);
      }

      // Load calorie goals
      const { data: goalsData, error: goalsError } = await supabase
        .from('calorie_goals')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (goalsData) {
        setCalorieGoal(goalsData);
      }

      // Load diet logs
      const { data: dietData, error: dietError } = await supabase
        .from('diet_logs')
        .select('*')
        .eq('user_id', user?.id)
        .order('date', { ascending: false });

      if (dietError) throw dietError;
      setDietLogs(dietData as DietLog[]);

      // Load water logs
      const { data: waterData, error: waterError } = await supabase
        .from('water_logs')
        .select('*')
        .eq('user_id', user?.id)
        .order('date', { ascending: false });

      if (waterError) throw waterError;
      setWaterLogs(waterData || []);

    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load fitness data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadWorkoutPlanDetails = async (planId: string) => {
    try {
      // Load workout days
      const { data: daysData, error: daysError } = await supabase
        .from('workout_days')
        .select('*')
        .eq('workout_plan_id', planId)
        .order('day_number');

      if (daysError) throw daysError;
      setWorkoutDays(daysData || []);

      // Load workout exercises
      const { data: exercisesData, error: exercisesError } = await supabase
        .from('workout_exercises')
        .select('*')
        .in('workout_day_id', daysData?.map(d => d.id) || [])
        .order('order_index');

      if (exercisesError) throw exercisesError;
      setWorkoutExercises(exercisesData || []);

    } catch (error) {
      console.error('Error loading workout plan details:', error);
    }
  };

  // Calculate BMI when height or weight changes
  useEffect(() => {
  
    if (fitnessProfile.height && fitnessProfile.weight) {
      const heightInMeters = fitnessProfile.height / 100;
      const calculatedBMI = fitnessProfile.weight / (heightInMeters * heightInMeters);
      setBmi(Number(calculatedBMI.toFixed(1)));

      // Determine BMI status
      if (calculatedBMI < 18.5) {
        setBmiStatus('Underweight');
      } else if (calculatedBMI < 25) {
        setBmiStatus('Normal weight');
      } else if (calculatedBMI < 30) {
        setBmiStatus('Overweight');
      } else {
        setBmiStatus('Obese');
      }
    }
  }, [fitnessProfile.height, fitnessProfile.weight]);

  // Create new workout plan
  const createWorkoutPlan = async () => {
    try {
      if (!user) return;

      const { data, error } = await supabase
        .from('workout_plans')
        .insert({
          user_id: user.id,
          name: newWorkoutPlan.name,
          description: newWorkoutPlan.description,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      setWorkoutPlans(prev => [...prev, data]);
      setNewWorkoutPlan({ name: '', description: '' });
      setShowWorkoutDialog(false);
      setSuccessMessage('Workout plan created successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);

      // Reload data
      await loadData();
    } catch (error) {
      console.error('Error creating workout plan:', error);
    }
  };

  // Create default workout plan
  const createDefaultWorkoutPlan = async () => {
    try {
      if (!user) return;

      // Create the workout plan
      const { data: planData, error: planError } = await supabase
        .from('workout_plans')
        .insert({
          user_id: user.id,
          name: '3-Day Split Workout Plan',
          description: 'A comprehensive 3-day split focusing on chest/triceps, back/biceps, and shoulders/abs with variations for days 4-6.',
          is_active: true
        })
        .select()
        .single();

      if (planError) throw planError;

      const planId = planData.id;

      // Create workout days
      const days = [
        { day_number: 1, day_name: 'Chest & Triceps', focus_areas: ['chest', 'triceps'], notes: 'Focus on chest development and tricep strength' },
        { day_number: 2, day_name: 'Back & Biceps', focus_areas: ['back', 'biceps'], notes: 'Focus on back thickness and bicep development' },
        { day_number: 3, day_name: 'Shoulders & Abs', focus_areas: ['shoulders', 'abs'], notes: 'Focus on shoulder development and core strength' },
        { day_number: 4, day_name: 'Chest & Triceps (Variation)', focus_areas: ['chest', 'triceps'], notes: 'Higher reps, slow tempo, hold at squeeze' },
        { day_number: 5, day_name: 'Back & Biceps (Variation)', focus_areas: ['back', 'biceps'], notes: 'Slow negatives (eccentric), isometric pauses' },
        { day_number: 6, day_name: 'Shoulders & Abs (Variation)', focus_areas: ['shoulders', 'abs'], notes: 'Increase dumbbell weight, slower controlled movements, more plank hold time' }
      ];

      for (const day of days) {
        const { data: dayData, error: dayError } = await supabase
          .from('workout_days')
          .insert({
            workout_plan_id: planId,
            ...day
          })
          .select()
          .single();

        if (dayError) throw dayError;

        // Add exercises to this day
        const exerciseNames = getExercisesForDay(day.day_number);
        const { data: exerciseData } = await supabase
          .from('exercises')
          .select('id')
          .in('name', exerciseNames);

        if (exerciseData && exerciseData.length > 0) {
          const workoutExercises = exerciseData.map((exercise, index) => ({
            workout_day_id: dayData.id,
            exercise_id: exercise.id,
            sets: getSetsForDay(day.day_number),
            reps: getRepsForDay(day.day_number),
            weight: null,
            rest_time: getRestTimeForDay(day.day_number),
            order_index: index + 1
          }));

          const { error: workoutExerciseError } = await supabase
            .from('workout_exercises')
            .insert(workoutExercises);

          if (workoutExerciseError) {
            console.error(`Error adding exercises for day ${day.day_number}:`, workoutExerciseError);
          }
        } else {
          console.warn(`No exercises found for day ${day.day_number}:`, exerciseNames);
        }
      }

      // Reload data
      await loadData();
      setSelectedPlan(planData);
      await loadWorkoutPlanDetails(planId);
      setSuccessMessage('Default workout plan created successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);

    } catch (error) {
      console.error('Error creating default workout plan:', error);
    }
  };

  // Helper functions for default workout plan
  const getExercisesForDay = (dayNumber: number): string[] => {
    switch (dayNumber) {
      case 1:
      case 4:
        return [
          'Dumbbell Chest Press', 'Incline Dumbbell Press', 'Dumbbell Chest Flies',
          'Push-ups', 'Diamond Push-ups', 'Overhead Dumbbell Extension', 'Dumbbell Kickback'
        ];
      case 2:
      case 5:
        return [
          'Bent Over Rows', 'Deadlifts', 'Shrugs', 'Dumbbell Bicep Curls', 'Hammer Curls'
        ];
      case 3:
      case 6:
        return [
          'Front Raises', 'Lateral Raises', 'Shoulder Press', 'Crunches', 'Plank', 'Mountain Climbers'
        ];
      default:
        return [];
    }
  };

  const getSetsForDay = (dayNumber: number): number => {
    return dayNumber <= 3 ? 3 : (dayNumber === 6 ? 4 : 3);
  };

  const getRepsForDay = (dayNumber: number): number => {
    switch (dayNumber) {
      case 4: return 15;
      case 5: return 12;
      case 6: return 8;
      default: return 10;
    }
  };

  const getRestTimeForDay = (dayNumber: number): number => {
    switch (dayNumber) {
      case 4: return 45;
      case 5: return 75;
      case 6: return 90;
      default: return 60;
    }
  };

  // Utility functions
  const getTodayWaterIntake = () => {
    const today = new Date().toISOString().split('T')[0];
    return waterLogs
      .filter(log => log.date === today)
      .reduce((total, log) => total + log.amount_ml, 0);
  };

  const getTodayCalories = () => {
    const today = new Date().toISOString().split('T')[0];
    return dietLogs
      .filter(log => log.date === today)
      .reduce((total, log) => total + (log.calories || 0), 0);
  };

  const waterProgress = (getTodayWaterIntake() / calorieGoal.daily_water_target_ml) * 100;
  const calorieProgress = (getTodayCalories() / calorieGoal.daily_calorie_target) * 100;

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading fitness data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-600 mb-4">
              <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Data</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={loadData} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-2">
      {/* Success Message */}
      {successMessage && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span className="text-green-800">{successMessage}</span>
        </div>
      )}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="">

        <TabsList className=" flex w-fit items-end justify-end ml-auto ">
          <TabsTrigger value="metrics" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Health Metrics
          </TabsTrigger>
          <TabsTrigger value="workouts" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Workout Tracking
          </TabsTrigger>
          <TabsTrigger value="nutrition" className="flex items-center gap-2">
            <Utensils className="h-4 w-4" />
            Nutrition
          </TabsTrigger>
        </TabsList>

        {/* Health Metrics Tab */}
        <TabsContent value="metrics" className="space-y-8">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold text-white">Body Metrics</h2>
              <p className="text-gray-400 text-sm">Track your health progress</p>
            </div>
            <Button
              onClick={() => setShowProfileDialog(true)}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-500 hover:to-indigo-400 text-white shadow px-5 py-2 flex items-center gap-2"
            >
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>

          {/* Main Card */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 shadow-2xl overflow-hidden">
            {/* Background glow */}
            <div className="absolute -inset-20 bg-gradient-to-r from-blue-500/20 via-purple-500/10 to-pink-500/20 blur-3xl opacity-30" />

            <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              {/* Left: BMI Visualization */}
              {bmi && (
                <div className="flex flex-col items-center justify-center">
                  <div className="relative w-52 h-52">
                    {/* Circle track */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="104"
                        cy="104"
                        r="95"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="104"
                        cy="104"
                        r="95"
                        stroke="url(#bmiGradient)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={2 * Math.PI * 95}
                        strokeDashoffset={
                          2 * Math.PI * 95 - (bmi / 40) * (2 * Math.PI * 95)
                        }
                      />
                      <defs>
                        <linearGradient id="bmiGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="50%" stopColor="#a855f7" />
                          <stop offset="100%" stopColor="#ec4899" />
                        </linearGradient>
                      </defs>
                    </svg>

                    {/* Center Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="text-4xl font-bold text-white">{bmi}</div>
                      <div
                        className={`mt-2 text-sm px-3 py-1 rounded-full ${bmiStatus === "Normal weight"
                          ? "bg-green-500/20 text-green-300 border border-green-500/40"
                          : "bg-red-500/20 text-red-300 border border-red-500/40"
                          }`}
                      >
                        {bmiStatus}
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 text-gray-400 text-sm">
                    {fitnessProfile.gender && `Gender: ${fitnessProfile.gender}`}
                  </p>
                </div>
              )}

              {/* Right: Stats Grid */}
              <div className="grid grid-cols-2 gap-6 text-center">
                {/* Height */}
                <div className="bg-gray-800/60 rounded-2xl p-6">
                  <div className="text-xl font-bold text-blue-400">
                    {fitnessProfile.height || "--"} cm
                  </div>
                  <p className="text-gray-400 text-sm mt-1">Height</p>
                </div>

                {/* Weight */}
                <div className="bg-gray-800/60 rounded-2xl p-6">
                  <div className="text-xl font-bold text-green-400">
                    {fitnessProfile.weight || "--"} kg
                  </div>
                  <p className="text-gray-400 text-sm mt-1">Weight</p>
                </div>

                {/* Age */}
                <div className="bg-gray-800/60 rounded-2xl p-6">
                  <div className="text-xl font-bold text-purple-400">
                    {fitnessProfile.age || "--"} yrs
                  </div>
                  <p className="text-gray-400 text-sm mt-1">Age</p>
                </div>

                {/* Target */}
                {fitnessProfile.target_weight && (
                  <div className="bg-gray-800/60 rounded-2xl p-6">
                    <div className="text-xl font-bold text-orange-400">
                      🎯 {fitnessProfile.target_weight} kg
                    </div>
                    <p className="text-gray-400 text-sm mt-1">
                      {fitnessProfile.weight &&
                        fitnessProfile.target_weight > fitnessProfile.weight
                        ? "Goal: Gain"
                        : "Goal: Lose"}
                    </p>
                    {/* Progress bar */}
                    <div className="w-full h-2 bg-gray-700 rounded-full mt-3">
                      <div
                        className="h-full bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full"
                        style={{
                          width: `${Math.min(
                            (fitnessProfile.weight / fitnessProfile.target_weight) *
                            100,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>



        {/* Workout Tracking Tab */}
        <TabsContent value="workouts" className="space-y-6">
           <Workout />
        </TabsContent>
        
        

        {/* Diet & Water Tab */}
        <TabsContent value="nutrition" className="space-y-10">
          {/* Top Grid: Water + Calories side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Water Tracking */}
            <div className="relative bg-gradient-to-br from-blue-900/40 to-gray-900 rounded-3xl p-6 shadow-xl overflow-hidden">
              <div className="absolute -inset-20 bg-blue-500/20 blur-3xl opacity-30" />
              <div className="relative flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Droplets className="h-5 w-5 text-blue-400" /> Water Intake
                </h2>
                <Button
                  onClick={() => setShowWaterDialog(true)}
                  className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-500 hover:to-indigo-400 text-white px-4 py-1.5 text-sm shadow flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>

              <div className="flex items-center gap-6">
                {/* Circular Progress */}
                <div className="relative w-36 h-36 shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="72" cy="72" r="60" stroke="rgba(255,255,255,0.1)" strokeWidth="10" fill="none" />
                    <circle
                      cx="72"
                      cy="72"
                      r="60"
                      stroke="url(#waterGradient)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 60}
                      strokeDashoffset={2 * Math.PI * 60 - (waterProgress / 100) * (2 * Math.PI * 60)}
                    />
                    <defs>
                      <linearGradient id="waterGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold text-blue-400">{getTodayWaterIntake()} ml</span>
                    <span className="text-xs text-gray-400">of {calorieGoal.daily_water_target_ml} ml</span>
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/60 rounded-xl p-4 text-center">
                    <p className="text-xs text-gray-400">Today</p>
                    <p className="text-base font-semibold text-blue-400">{getTodayWaterIntake()} ml</p>
                  </div>
                  <div className="bg-gray-800/60 rounded-xl p-4 text-center">
                    <p className="text-xs text-gray-400">Goal</p>
                    <p className="text-base font-semibold text-cyan-400">{calorieGoal.daily_water_target_ml} ml</p>
                  </div>
                </div>
              </div>
              <p className="text-center text-xs text-gray-400 mt-4">
                {waterProgress >= 100 ? "Daily goal achieved! 🎉" : `${Math.round(calorieGoal.daily_water_target_ml - getTodayWaterIntake())} ml left`}
              </p>
            </div>

            {/* Calorie Tracking */}
            <div className="relative bg-gradient-to-br from-green-900/40 to-gray-900 rounded-3xl p-6 shadow-xl overflow-hidden">
              <div className="absolute -inset-20 bg-green-500/20 blur-3xl opacity-30" />
              <div className="relative flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-green-400" /> Calories
                </h2>
                <Button
                  onClick={() => setShowDietDialog(true)}
                  className="rounded-lg bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white px-4 py-1.5 text-sm shadow flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>

              <div className="flex items-center gap-6">
                {/* Circular Calorie Progress */}
                <div className="relative w-40 h-40 shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="80" cy="80" r="65" stroke="rgba(255,255,255,0.1)" strokeWidth="10" fill="none" />
                    <circle
                      cx="80"
                      cy="80"
                      r="65"
                      stroke="url(#calorieGradient)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 65}
                      strokeDashoffset={2 * Math.PI * 65 - (calorieProgress / 100) * (2 * Math.PI * 65)}
                    />
                    <defs>
                      <linearGradient id="calorieGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#22c55e" />
                        <stop offset="100%" stopColor="#84cc16" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-green-400">{getTodayCalories()}</span>
                    <span className="text-xs text-gray-400">of {calorieGoal.daily_calorie_target} cal</span>
                  </div>
                </div>

                {/* Macro Breakdown */}
                <div className="flex-1 grid grid-cols-3 gap-3 text-center">
                  <div className="bg-gray-800/60 rounded-xl p-4">
                    <p className="text-xs text-gray-400">Protein</p>
                    <p className="text-sm font-bold text-green-400">
                      {dietLogs.filter(log => log.date === new Date().toISOString().split("T")[0]).reduce((t, l) => t + (l.protein || 0), 0).toFixed(1)}g
                    </p>
                  </div>
                  <div className="bg-gray-800/60 rounded-xl p-4">
                    <p className="text-xs text-gray-400">Carbs</p>
                    <p className="text-sm font-bold text-yellow-400">
                      {dietLogs.filter(log => log.date === new Date().toISOString().split("T")[0]).reduce((t, l) => t + (l.carbs || 0), 0).toFixed(1)}g
                    </p>
                  </div>
                  <div className="bg-gray-800/60 rounded-xl p-4">
                    <p className="text-xs text-gray-400">Fat</p>
                    <p className="text-sm font-bold text-red-400">
                      {dietLogs.filter(log => log.date === new Date().toISOString().split("T")[0]).reduce((t, l) => t + (l.fat || 0), 0).toFixed(1)}g
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-center text-xs text-gray-400 mt-4">
                {calorieProgress >= 100 ? "Daily goal reached! 🎯" : `${calorieGoal.daily_calorie_target - getTodayCalories()} cal left`}
              </p>
            </div>
          </div>

          {/* Recent Diet Logs */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 shadow-xl overflow-hidden">
            <h2 className="text-xl font-semibold text-white mb-2">Recent Food Intake</h2>
            <p className="text-gray-400 text-xs mb-4">Your latest meals & snacks</p>

            {dietLogs.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No food entries yet. Start tracking your meals!</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-700">
                      <TableHead className="text-gray-400 text-xs">Date</TableHead>
                      <TableHead className="text-gray-400 text-xs">Meal</TableHead>
                      <TableHead className="text-gray-400 text-xs">Food</TableHead>
                      <TableHead className="text-gray-400 text-xs">Calories</TableHead>
                      <TableHead className="text-gray-400 text-xs">Protein</TableHead>
                      <TableHead className="text-gray-400 text-xs">Carbs</TableHead>
                      <TableHead className="text-gray-400 text-xs">Fat</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dietLogs
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 10)
                      .map(log => (
                        <TableRow key={log.id} className="border-gray-800 hover:bg-gray-800/50">
                          <TableCell className="text-gray-300 text-sm">{new Date(log.date).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-gray-300 border-gray-600 text-xs">
                              {log.meal_type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-gray-200 text-sm">{log.food_name}</TableCell>
                          <TableCell className="text-gray-300 text-sm">{log.calories || "--"}</TableCell>
                          <TableCell className="text-gray-300 text-sm">{log.protein || "--"}g</TableCell>
                          <TableCell className="text-gray-300 text-sm">{log.carbs || "--"}g</TableCell>
                          <TableCell className="text-gray-300 text-sm">{log.fat || "--"}g</TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Profile Edit Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Fitness Profile</DialogTitle>
            <DialogDescription>Update your body metrics and goals</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  value={fitnessProfile.height || ''}
                  onChange={(e) => setFitnessProfile(prev => ({ ...prev, height: Number(e.target.value) || null }))}
                  placeholder="170"
                />
              </div>
              <div>
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  value={fitnessProfile.weight || ''}
                  onChange={(e) => setFitnessProfile(prev => ({ ...prev, weight: Number(e.target.value) || null }))}
                  placeholder="70"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={fitnessProfile.age || ''}
                  onChange={(e) => setFitnessProfile(prev => ({ ...prev, age: Number(e.target.value) || null }))}
                  placeholder="25"
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select value={fitnessProfile.gender || ''} onValueChange={(value) => setFitnessProfile(prev => ({ ...prev, gender: value as any }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="target_weight">Target Weight (kg)</Label>
              <Input
                id="target_weight"
                type="number"
                value={fitnessProfile.target_weight || ''}
                onChange={(e) => setFitnessProfile(prev => ({ ...prev, target_weight: Number(e.target.value) || null }))}
                placeholder="65"
              />
            </div>
            <div>
              <Label htmlFor="activity_level">Activity Level</Label>
              <Select value={fitnessProfile.activity_level || ''} onValueChange={(value) => setFitnessProfile(prev => ({ ...prev, activity_level: value as any }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select activity level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedentary">Sedentary</SelectItem>
                  <SelectItem value="lightly_active">Lightly Active</SelectItem>
                  <SelectItem value="moderately_active">Moderately Active</SelectItem>
                  <SelectItem value="very_active">Very Active</SelectItem>
                  <SelectItem value="extremely_active">Extremely Active</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={async () => {
                try {
                  if (!user) return;

                  const { error } = await supabase
                    .from('fitness_profiles')
                    .upsert({
                      user_id: user.id,
                      ...fitnessProfile
                    });

                  if (error) throw error;

                  setShowProfileDialog(false);
                  setSuccessMessage('Fitness profile updated successfully!');
                  setTimeout(() => setSuccessMessage(null), 3000);
                  await loadData();
                } catch (error) {
                  console.error('Error saving profile:', error);
                }
              }}>Save Profile</Button>
              <Button variant="outline" onClick={() => setShowProfileDialog(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Workout Plan Dialog */}
      <Dialog open={showWorkoutDialog} onOpenChange={setShowWorkoutDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Workout Plan</DialogTitle>
            <DialogDescription>Add a new workout routine</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="plan_name">Plan Name</Label>
              <Input
                id="plan_name"
                value={newWorkoutPlan.name}
                onChange={(e) => setNewWorkoutPlan(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., 5-Day Split"
              />
            </div>
            <div>
              <Label htmlFor="plan_description">Description</Label>
              <Input
                id="plan_description"
                value={newWorkoutPlan.description}
                onChange={(e) => setNewWorkoutPlan(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your workout plan"
              />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={createWorkoutPlan}>Create Plan</Button>
              <Button variant="outline" onClick={() => setShowWorkoutDialog(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Diet Log Dialog */}
      <Dialog open={showDietDialog} onOpenChange={setShowDietDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Food Entry</DialogTitle>
            <DialogDescription>Log your meal or snack</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="food_name">Food Name</Label>
              <Input
                id="food_name"
                value={dietForm.food_name}
                onChange={(e) => setDietForm(prev => ({ ...prev, food_name: e.target.value }))}
                placeholder="e.g., Grilled Chicken Breast"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="meal_type">Meal Type</Label>
                <Select value={dietForm.meal_type} onValueChange={(value) => setDietForm(prev => ({ ...prev, meal_type: value as any }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select meal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="breakfast">Breakfast</SelectItem>
                    <SelectItem value="lunch">Lunch</SelectItem>
                    <SelectItem value="dinner">Dinner</SelectItem>
                    <SelectItem value="snack">Snack</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="calories">Calories</Label>
                <Input
                  id="calories"
                  type="number"
                  value={dietForm.calories}
                  onChange={(e) => setDietForm(prev => ({ ...prev, calories: e.target.value }))}
                  placeholder="250"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="protein">Protein (g)</Label>
                <Input
                  id="protein"
                  type="number"
                  value={dietForm.protein}
                  onChange={(e) => setDietForm(prev => ({ ...prev, protein: e.target.value }))}
                  placeholder="25"
                />
              </div>
              <div>
                <Label htmlFor="carbs">Carbs (g)</Label>
                <Input
                  id="carbs"
                  type="number"
                  value={dietForm.carbs}
                  onChange={(e) => setDietForm(prev => ({ ...prev, carbs: e.target.value }))}
                  placeholder="30"
                />
              </div>
              <div>
                <Label htmlFor="fat">Fat (g)</Label>
                <Input
                  id="fat"
                  type="number"
                  value={dietForm.fat}
                  onChange={(e) => setDietForm(prev => ({ ...prev, fat: e.target.value }))}
                  placeholder="8"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="fiber">Fiber (g)</Label>
              <Input
                id="fiber"
                type="number"
                value={dietForm.fiber}
                onChange={(e) => setDietForm(prev => ({ ...prev, fiber: e.target.value }))}
                placeholder="5"
              />
            </div>
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                value={dietForm.notes}
                onChange={(e) => setDietForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Optional notes about the meal"
              />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={async () => {
                try {
                  if (!user) return;

                  const formData = {
                    user_id: user.id,
                    date: new Date().toISOString().split('T')[0],
                    meal_type: dietForm.meal_type,
                    food_name: dietForm.food_name,
                    calories: dietForm.calories ? parseInt(dietForm.calories) : null,
                    protein: dietForm.protein ? parseFloat(dietForm.protein) : null,
                    carbs: dietForm.carbs ? parseFloat(dietForm.carbs) : null,
                    fat: dietForm.fat ? parseFloat(dietForm.fat) : null,
                    fiber: dietForm.fiber ? parseFloat(dietForm.fiber) : null,
                    notes: dietForm.notes
                  };

                  const { error } = await supabase
                    .from('diet_logs')
                    .insert(formData);

                  if (error) throw error;

                  setShowDietDialog(false);
                  setDietForm({
                    food_name: '',
                    meal_type: 'breakfast',
                    calories: '',
                    protein: '',
                    carbs: '',
                    fat: '',
                    fiber: '',
                    notes: ''
                  });
                  setSuccessMessage('Food entry added successfully!');
                  setTimeout(() => setSuccessMessage(null), 3000);
                  await loadData();
                } catch (error) {
                  console.error('Error adding food:', error);
                }
              }}>Add Food</Button>
              <Button variant="outline" onClick={() => {
                setShowDietDialog(false);
                setDietForm({
                  food_name: '',
                  meal_type: 'breakfast',
                  calories: '',
                  protein: '',
                  carbs: '',
                  fat: '',
                  fiber: '',
                  notes: ''
                });
              }}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Water Log Dialog */}
      <Dialog open={showWaterDialog} onOpenChange={setShowWaterDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Water Intake</DialogTitle>
            <DialogDescription>Log your water consumption</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="water_amount">Amount (ml)</Label>
              <Input
                id="water_amount"
                type="number"
                value={waterForm.amount_ml}
                onChange={(e) => setWaterForm(prev => ({ ...prev, amount_ml: e.target.value }))}
                placeholder="250"
              />
            </div>
            <div>
              <Label htmlFor="water_time">Time of Day</Label>
              <Input
                id="water_time"
                type="time"
                value={waterForm.time_of_day}
                onChange={(e) => setWaterForm(prev => ({ ...prev, time_of_day: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="water_notes">Notes</Label>
              <Input
                id="water_notes"
                value={waterForm.notes}
                onChange={(e) => setWaterForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Optional notes"
              />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={async () => {
                try {
                  if (!user) return;

                  const formData = {
                    user_id: user.id,
                    date: new Date().toISOString().split('T')[0],
                    amount_ml: parseInt(waterForm.amount_ml) || 0,
                    time_of_day: waterForm.time_of_day || new Date().toLocaleTimeString(),
                    notes: waterForm.notes
                  };

                  const { error } = await supabase
                    .from('water_logs')
                    .insert(formData);

                  if (error) throw error;

                  setShowWaterDialog(false);
                  setWaterForm({
                    amount_ml: '',
                    time_of_day: '',
                    notes: ''
                  });
                  setSuccessMessage('Water intake logged successfully!');
                  setTimeout(() => setSuccessMessage(null), 3000);
                  await loadData();
                } catch (error) {
                  console.error('Error adding water:', error);
                }
              }}>Add Water</Button>
              <Button variant="outline" onClick={() => {
                setShowWaterDialog(false);
                setWaterForm({
                  amount_ml: '',
                  time_of_day: '',
                  notes: ''
                });
              }}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
