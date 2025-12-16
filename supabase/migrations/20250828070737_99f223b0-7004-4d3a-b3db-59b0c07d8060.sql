-- Fix security warnings by setting search_path for functions
ALTER FUNCTION public.update_updated_at_column() SET search_path = public;
ALTER FUNCTION public.handle_new_user() SET search_path = public;

-- Add transport_mode field to trips table
ALTER TABLE public.trips ADD COLUMN transport_mode TEXT DEFAULT 'plane';

-- Update existing trips to have a default transport mode
UPDATE public.trips SET transport_mode = 'plane' WHERE transport_mode IS NULL;

-- Create fitness profile table for user metrics
CREATE TABLE public.fitness_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  height DECIMAL(5, 2), -- in cm
  weight DECIMAL(5, 2), -- in kg
  age INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  target_weight DECIMAL(5, 2),
  activity_level TEXT CHECK (activity_level IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create workout plans table
CREATE TABLE public.workout_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create workout days table
CREATE TABLE public.workout_days (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_plan_id UUID NOT NULL REFERENCES public.workout_plans(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL,
  day_name TEXT NOT NULL,
  focus_areas TEXT[], -- array of body parts
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(workout_plan_id, day_number)
);

-- Create exercises table
CREATE TABLE public.exercises (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- chest, back, shoulders, arms, legs, abs, cardio
  body_part TEXT NOT NULL, -- specific muscle group
  equipment TEXT, -- dumbbell, barbell, bodyweight, etc.
  instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create workout exercises table (many-to-many relationship)
CREATE TABLE public.workout_exercises (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_day_id UUID NOT NULL REFERENCES public.workout_days(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  sets INTEGER DEFAULT 3,
  reps INTEGER DEFAULT 10,
  weight DECIMAL(6, 2), -- in kg
  duration INTEGER, -- in seconds for time-based exercises
  rest_time INTEGER DEFAULT 60, -- in seconds
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create workout logs table
CREATE TABLE public.workout_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_day_id UUID NOT NULL REFERENCES public.workout_days(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  duration INTEGER, -- total workout duration in minutes
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create exercise logs table
CREATE TABLE public.exercise_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_log_id UUID NOT NULL REFERENCES public.workout_logs(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  sets_completed INTEGER,
  reps_completed INTEGER,
  weight_used DECIMAL(6, 2),
  duration_completed INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create diet tracking table
CREATE TABLE public.diet_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  food_name TEXT NOT NULL,
  calories INTEGER,
  protein DECIMAL(5, 2), -- in grams
  carbs DECIMAL(5, 2), -- in grams
  fat DECIMAL(5, 2), -- in grams
  fiber DECIMAL(5, 2), -- in grams
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create water tracking table
CREATE TABLE public.water_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  amount_ml INTEGER NOT NULL, -- amount of water consumed in ml
  time_of_day TIME,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create calorie goals table
CREATE TABLE public.calorie_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  daily_calorie_target INTEGER NOT NULL,
  daily_protein_target DECIMAL(5, 2),
  daily_carbs_target DECIMAL(5, 2),
  daily_fat_target DECIMAL(5, 2),
  daily_water_target_ml INTEGER DEFAULT 2000, -- default 2L
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for all new tables
ALTER TABLE public.fitness_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calorie_goals ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for fitness_profiles
CREATE POLICY "Users can view their own fitness profile" ON public.fitness_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own fitness profile" ON public.fitness_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own fitness profile" ON public.fitness_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for workout_plans
CREATE POLICY "Users can view their own workout plans" ON public.workout_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own workout plans" ON public.workout_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own workout plans" ON public.workout_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own workout plans" ON public.workout_plans FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for workout_days
CREATE POLICY "Users can view workout days of their plans" ON public.workout_days FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.workout_plans WHERE id = workout_plan_id AND user_id = auth.uid())
);
CREATE POLICY "Users can create workout days in their plans" ON public.workout_days FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.workout_plans WHERE id = workout_plan_id AND user_id = auth.uid())
);
CREATE POLICY "Users can update workout days in their plans" ON public.workout_days FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.workout_plans WHERE id = workout_plan_id AND user_id = auth.uid())
);
CREATE POLICY "Users can delete workout days in their plans" ON public.workout_days FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.workout_plans WHERE id = workout_plan_id AND user_id = auth.uid())
);

-- Create RLS policies for exercises (public read, authenticated write)
CREATE POLICY "Anyone can view exercises" ON public.exercises FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create exercises" ON public.exercises FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update exercises" ON public.exercises FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete exercises" ON public.exercises FOR DELETE USING (auth.role() = 'authenticated');

-- Create RLS policies for workout_exercises
CREATE POLICY "Users can view exercises in their workout days" ON public.workout_exercises FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.workout_days wd 
    JOIN public.workout_plans wp ON wd.workout_plan_id = wp.id 
    WHERE wd.id = workout_day_id AND wp.user_id = auth.uid()
  )
);
CREATE POLICY "Users can create exercises in their workout days" ON public.workout_exercises FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workout_days wd 
    JOIN public.workout_plans wp ON wd.workout_plan_id = wp.id 
    WHERE wd.id = workout_day_id AND wp.user_id = auth.uid()
  )
);
CREATE POLICY "Users can update exercises in their workout days" ON public.workout_exercises FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.workout_days wd 
    JOIN public.workout_plans wp ON wd.workout_plan_id = wp.id 
    WHERE wd.id = workout_day_id AND wp.user_id = auth.uid()
  )
);
CREATE POLICY "Users can delete exercises in their workout days" ON public.workout_exercises FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.workout_days wd 
    JOIN public.workout_plans wp ON wd.workout_plan_id = wp.id 
    WHERE wd.id = workout_day_id AND wp.user_id = auth.uid()
  )
);

-- Create RLS policies for workout_logs
CREATE POLICY "Users can view their own workout logs" ON public.workout_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own workout logs" ON public.workout_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own workout logs" ON public.workout_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own workout logs" ON public.workout_logs FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for exercise_logs
CREATE POLICY "Users can view exercise logs in their workout logs" ON public.exercise_logs FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.workout_logs wl 
    WHERE wl.id = workout_log_id AND wl.user_id = auth.uid()
  )
);
CREATE POLICY "Users can create exercise logs in their workout logs" ON public.exercise_logs FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workout_logs wl 
    WHERE wl.id = workout_log_id AND wl.user_id = auth.uid()
  )
);
CREATE POLICY "Users can update exercise logs in their workout logs" ON public.exercise_logs FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.workout_logs wl 
    WHERE wl.id = workout_log_id AND wl.user_id = auth.uid()
  )
);
CREATE POLICY "Users can delete exercise logs in their workout logs" ON public.exercise_logs FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.workout_logs wl 
    WHERE wl.id = workout_log_id AND wl.user_id = auth.uid()
  )
);

-- Create RLS policies for diet_logs
CREATE POLICY "Users can view their own diet logs" ON public.diet_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own diet logs" ON public.diet_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own diet logs" ON public.diet_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own diet logs" ON public.diet_logs FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for water_logs
CREATE POLICY "Users can view their own water logs" ON public.water_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own water logs" ON public.water_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own water logs" ON public.water_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own water logs" ON public.water_logs FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for calorie_goals
CREATE POLICY "Users can view their own calorie goals" ON public.calorie_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own calorie goals" ON public.calorie_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own calorie goals" ON public.calorie_goals FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_fitness_profiles_updated_at BEFORE UPDATE ON public.fitness_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_workout_plans_updated_at BEFORE UPDATE ON public.workout_plans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_workout_days_updated_at BEFORE UPDATE ON public.workout_days FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON public.exercises FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_workout_exercises_updated_at BEFORE UPDATE ON public.workout_exercises FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_workout_logs_updated_at BEFORE UPDATE ON public.workout_logs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_exercise_logs_updated_at BEFORE UPDATE ON public.exercise_logs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_diet_logs_updated_at BEFORE UPDATE ON public.diet_logs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_water_logs_updated_at BEFORE UPDATE ON public.water_logs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_calorie_goals_updated_at BEFORE UPDATE ON public.calorie_goals FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default exercises for the workout plan
INSERT INTO public.exercises (name, category, body_part, equipment, instructions) VALUES
-- Chest exercises
('Dumbbell Chest Press', 'chest', 'middle_chest', 'dumbbell', 'Lie on bench, press dumbbells up and down'),
('Incline Dumbbell Press', 'chest', 'upper_chest', 'dumbbell', 'Lie on inclined bench, press dumbbells up and down'),
('Dumbbell Chest Flies (Side)', 'chest', 'outer_chest', 'dumbbell', 'Lie on bench, open arms wide and bring together'),
('Dumbbell Chest Flies (Down/Decline)', 'chest', 'lower_chest', 'dumbbell', 'Lie on decline bench, open arms wide and bring together'),
('Push-ups (Standard)', 'chest', 'overall_chest', 'bodyweight', 'Standard push-up position'),
('Push-ups (Wide)', 'chest', 'outer_chest', 'bodyweight', 'Wide hand position push-ups'),
('Push-ups (Diamond)', 'chest', 'inner_chest', 'bodyweight', 'Hands in diamond shape, more tricep focus'),
('Dumbbell Pullovers', 'chest', 'upper_chest', 'dumbbell', 'Lie on bench, pull dumbbell over chest'),
('Dumbbell Narrow Grip Chest Flies', 'chest', 'inner_chest', 'dumbbell', 'Close grip chest flies for inner chest'),

-- Triceps exercises
('Overhead Dumbbell Extension', 'arms', 'long_head_triceps', 'dumbbell', 'Hold dumbbell overhead, extend down'),
('Dumbbell Kickback', 'arms', 'lateral_head_triceps', 'dumbbell', 'Bend over, kick dumbbell back'),
('Dumbbell Skull Crushers', 'arms', 'long_medial_triceps', 'dumbbell', 'Lie on bench, lower dumbbell to forehead'),
('Dumbbell Close-Grip Press', 'arms', 'medial_lateral_triceps', 'dumbbell', 'Close grip dumbbell press'),

-- Back exercises
('Dumbbell Reverse Flys', 'back', 'rear_deltoids', 'dumbbell', 'Bend over, raise dumbbells to sides'),
('Bent Over Rows', 'back', 'middle_back', 'dumbbell', 'Bend over, pull dumbbells to chest'),
('Narrow Grip Bent Over Rows', 'back', 'lower_lats', 'dumbbell', 'Close grip bent over rows'),
('Deadlifts', 'back', 'lower_back', 'dumbbell', 'Stand with feet shoulder-width, lift from ground'),
('Shrugs', 'back', 'upper_traps', 'dumbbell', 'Stand straight, lift shoulders up and down'),

-- Biceps exercises
('Dumbbell Bicep Curls', 'arms', 'overall_biceps', 'dumbbell', 'Stand straight, curl dumbbells up'),
('Concentration Curls', 'arms', 'short_head_biceps', 'dumbbell', 'Sit, rest elbow on thigh, curl dumbbell'),
('Hammer Curls', 'arms', 'brachialis', 'dumbbell', 'Hold dumbbells like hammers, curl up'),
('Wide Bicep Curls', 'arms', 'long_head_biceps', 'dumbbell', 'Wide stance, curl dumbbells up'),

-- Shoulder exercises
('Front Raises', 'shoulders', 'anterior_deltoid', 'dumbbell', 'Stand straight, raise dumbbells to front'),
('Lateral Raises', 'shoulders', 'lateral_deltoid', 'dumbbell', 'Stand straight, raise dumbbells to sides'),
('Bench Hand Raises (Left/Right)', 'shoulders', 'front_delts', 'bodyweight', 'Bench hand raises for stability'),
('Bent Lateral Raises', 'shoulders', 'rear_deltoid', 'dumbbell', 'Bend over, raise dumbbells to sides'),
('Upright Row', 'shoulders', 'traps_lateral', 'dumbbell', 'Stand straight, pull dumbbells up to chin'),
('Shoulder Press', 'shoulders', 'front_side_delts', 'dumbbell', 'Press dumbbells overhead'),
('Heavy Lift Up Shoulder', 'shoulders', 'overall_shoulder', 'dumbbell', 'Heavy shoulder press for overall development'),

-- Abs exercises
('Crunches', 'abs', 'upper_abs', 'bodyweight', 'Lie on back, lift shoulders off ground'),
('Twisters', 'abs', 'obliques', 'bodyweight', 'Sit, twist torso side to side'),
('Hollow Hold', 'abs', 'core_lower_abs', 'bodyweight', 'Lie on back, lift legs and shoulders'),
('Mountain Climbers', 'abs', 'lower_abs', 'bodyweight', 'In plank position, alternate knee to chest'),
('Plank', 'abs', 'entire_core', 'bodyweight', 'Hold push-up position on forearms'),
('Toe Touches', 'abs', 'upper_abs', 'bodyweight', 'Lie on back, touch toes with hands');

-- Create a default workout plan for new users
-- This will be created when a user first accesses the workout tab
-- The plan will be customizable through the UI