# Database Setup Script for Life Flow Suite
# This script will help you set up the fitness tracking database

Write-Host "🏋️ Life Flow Suite - Database Setup" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

# Check if Supabase CLI is available
Write-Host "Checking for Supabase CLI..." -ForegroundColor Yellow
try {
    $supabaseVersion = supabase --version 2>$null
    if ($supabaseVersion) {
        Write-Host "✅ Supabase CLI found: $supabaseVersion" -ForegroundColor Green
        $useCLI = $true
    } else {
        $useCLI = $false
    }
} catch {
    $useCLI = $false
}

if (-not $useCLI) {
    Write-Host "❌ Supabase CLI not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "📋 Manual Setup Required:" -ForegroundColor Yellow
    Write-Host "1. Go to your Supabase Dashboard" -ForegroundColor White
    Write-Host "2. Navigate to SQL Editor" -ForegroundColor White
    Write-Host "3. Run the SQL scripts provided below" -ForegroundColor White
    Write-Host ""
    
    # Create SQL files for manual execution
    Write-Host "📁 Creating SQL files for manual execution..." -ForegroundColor Yellow
    
    # Migration SQL
    $migrationSQL = @"
-- Migration Script for Fitness Tracking Tables
-- Run this in your Supabase SQL Editor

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
"@

    $migrationSQL | Out-File -FilePath "01_create_tables.sql" -Encoding UTF8
    Write-Host "✅ Created: 01_create_tables.sql" -ForegroundColor Green
    
    # RLS SQL
    $rlsSQL = @"
-- Enable Row Level Security (RLS) and Create Policies
-- Run this after creating the tables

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
"@

    $rlsSQL | Out-File -FilePath "02_enable_rls.sql" -Encoding UTF8
    Write-Host "✅ Created: 02_enable_rls.sql" -ForegroundColor Green
    
    # Triggers SQL
    $triggersSQL = @"
-- Create triggers for automatic timestamp updates
-- Run this after enabling RLS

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
"@

    $triggersSQL | Out-File -FilePath "03_create_triggers.sql" -Encoding UTF8
    Write-Host "✅ Created: 03_create_triggers.sql" -ForegroundColor Green
    
    # Exercises SQL
    $exercisesSQL = @"
-- Insert default exercises for the workout plan
-- Run this after creating triggers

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
"@

    $exercisesSQL | Out-File -FilePath "04_insert_exercises.sql" -Encoding UTF8
    Write-Host "✅ Created: 04_insert_exercises.sql" -ForegroundColor Green
    
    # Workout Plan SQL
    $workoutPlanSQL = @"
-- Create the default 6-day workout plan
-- Run this after inserting exercises

-- Create a default workout plan for the current user
INSERT INTO public.workout_plans (user_id, name, description, is_active) 
SELECT 
  id as user_id,
  '3-Day Split Workout Plan',
  'A comprehensive 3-day split focusing on chest/triceps, back/biceps, and shoulders/abs with variations for days 4-6.',
  true
FROM auth.users 
WHERE id = auth.uid() -- This will use the current authenticated user
ON CONFLICT (user_id) DO NOTHING;

-- Get the workout plan ID
DO $$
DECLARE
  plan_id UUID;
BEGIN
  SELECT id INTO plan_id FROM public.workout_plans WHERE user_id = auth.uid() LIMIT 1;
  
  IF plan_id IS NOT NULL THEN
    -- Create Day 1: Chest & Triceps
    INSERT INTO public.workout_days (workout_plan_id, day_number, day_name, focus_areas, notes) VALUES
    (plan_id, 1, 'Chest & Triceps', ARRAY['chest', 'triceps'], 'Focus on chest development and tricep strength');

    -- Create Day 2: Back & Biceps  
    INSERT INTO public.workout_days (workout_plan_id, day_number, day_name, focus_areas, notes) VALUES
    (plan_id, 2, 'Back & Biceps', ARRAY['back', 'biceps'], 'Focus on back thickness and bicep development');

    -- Create Day 3: Shoulders & Abs
    INSERT INTO public.workout_days (workout_plan_id, day_number, day_name, focus_areas, notes) VALUES
    (plan_id, 3, 'Shoulders & Abs', ARRAY['shoulders', 'abs'], 'Focus on shoulder development and core strength');

    -- Create Day 4: Chest & Triceps (Variation)
    INSERT INTO public.workout_days (workout_plan_id, day_number, day_name, focus_areas, notes) VALUES
    (plan_id, 4, 'Chest & Triceps (Variation)', ARRAY['chest', 'triceps'], 'Higher reps, slow tempo, hold at squeeze');

    -- Create Day 5: Back & Biceps (Variation)
    INSERT INTO public.workout_days (workout_plan_id, day_number, day_name, focus_areas, notes) VALUES
    (plan_id, 5, 'Back & Biceps (Variation)', ARRAY['back', 'biceps'], 'Slow negatives (eccentric), isometric pauses');

    -- Create Day 6: Shoulders & Abs (Variation)
    INSERT INTO public.workout_days (workout_plan_id, day_number, day_name, focus_areas, notes) VALUES
    (plan_id, 6, 'Shoulders & Abs (Variation)', ARRAY['shoulders', 'abs'], 'Increase dumbbell weight, slower controlled movements, more plank hold time');

    -- Now add exercises to each day
    -- Day 1: Chest & Triceps
    INSERT INTO public.workout_exercises (workout_day_id, exercise_id, sets, reps, weight, rest_time, order_index)
    SELECT 
      (SELECT id FROM public.workout_days WHERE workout_plan_id = plan_id AND day_number = 1),
      id,
      3, 10, NULL, 60, row_number() OVER ()
    FROM public.exercises 
    WHERE name IN (
      'Dumbbell Chest Press',
      'Incline Dumbbell Press', 
      'Dumbbell Chest Flies (Side)',
      'Dumbbell Chest Flies (Down/Decline)',
      'Push-ups (Standard)',
      'Push-ups (Wide)',
      'Push-ups (Diamond)',
      'Dumbbell Pullovers',
      'Dumbbell Narrow Grip Chest Flies',
      'Overhead Dumbbell Extension',
      'Dumbbell Kickback',
      'Dumbbell Skull Crushers',
      'Dumbbell Close-Grip Press'
    );

    -- Day 2: Back & Biceps
    INSERT INTO public.workout_exercises (workout_day_id, exercise_id, sets, reps, weight, rest_time, order_index)
    SELECT 
      (SELECT id FROM public.workout_days WHERE workout_plan_id = plan_id AND day_number = 2),
      id,
      3, 10, NULL, 60, row_number() OVER ()
    FROM public.exercises 
    WHERE name IN (
      'Dumbbell Reverse Flys',
      'Bent Over Rows',
      'Narrow Grip Bent Over Rows',
      'Deadlifts',
      'Shrugs',
      'Dumbbell Bicep Curls',
      'Concentration Curls',
      'Hammer Curls',
      'Wide Bicep Curls'
    );

    -- Day 3: Shoulders & Abs
    INSERT INTO public.workout_exercises (workout_day_id, exercise_id, sets, reps, weight, rest_time, order_index)
    SELECT 
      (SELECT id FROM public.workout_days WHERE workout_plan_id = plan_id AND day_number = 3),
      id,
      3, 10, NULL, 60, row_number() OVER ()
    FROM public.exercises 
    WHERE name IN (
      'Front Raises',
      'Lateral Raises',
      'Bench Hand Raises (Left/Right)',
      'Bent Lateral Raises',
      'Upright Row',
      'Shoulder Press',
      'Heavy Lift Up Shoulder',
      'Crunches',
      'Twisters',
      'Hollow Hold',
      'Mountain Climbers',
      'Plank',
      'Toe Touches'
    );

    -- Day 4: Chest & Triceps (Variation) - Same exercises but different parameters
    INSERT INTO public.workout_exercises (workout_day_id, exercise_id, sets, reps, weight, rest_time, order_index)
    SELECT 
      (SELECT id FROM public.workout_days WHERE workout_plan_id = plan_id AND day_number = 4),
      id,
      3, 15, NULL, 45, row_number() OVER ()
    FROM public.exercises 
    WHERE name IN (
      'Dumbbell Chest Press',
      'Incline Dumbbell Press', 
      'Dumbbell Chest Flies (Side)',
      'Dumbbell Chest Flies (Down/Decline)',
      'Push-ups (Standard)',
      'Push-ups (Wide)',
      'Push-ups (Diamond)',
      'Dumbbell Pullovers',
      'Dumbbell Narrow Grip Chest Flies',
      'Overhead Dumbbell Extension',
      'Dumbbell Kickback',
      'Dumbbell Skull Crushers',
      'Dumbbell Close-Grip Press'
    );

    -- Day 5: Back & Biceps (Variation) - Same exercises but different parameters
    INSERT INTO public.workout_exercises (workout_day_id, exercise_id, sets, reps, weight, rest_time, order_index)
    SELECT 
      (SELECT id FROM public.workout_days WHERE workout_plan_id = plan_id AND day_number = 5),
      id,
      3, 12, NULL, 75, row_number() OVER ()
    FROM public.exercises 
    WHERE name IN (
      'Dumbbell Reverse Flys',
      'Bent Over Rows',
      'Narrow Grip Bent Over Rows',
      'Deadlifts',
      'Shrugs',
      'Dumbbell Bicep Curls',
      'Concentration Curls',
      'Hammer Curls',
      'Wide Bicep Curls'
    );

    -- Day 6: Shoulders & Abs (Variation) - Same exercises but different parameters
    INSERT INTO public.workout_exercises (workout_day_id, exercise_id, sets, reps, weight, rest_time, order_index)
    SELECT 
      (SELECT id FROM public.workout_days WHERE workout_plan_id = plan_id AND day_number = 6),
      id,
      4, 8, NULL, 90, row_number() OVER ()
    FROM public.exercises 
    WHERE name IN (
      'Front Raises',
      'Lateral Raises',
      'Bench Hand Raises (Left/Right)',
      'Bent Lateral Raises',
      'Upright Row',
      'Shoulder Press',
      'Heavy Lift Up Shoulder',
      'Crunches',
      'Twisters',
      'Hollow Hold',
      'Mountain Climbers',
      'Plank',
      'Toe Touches'
    );

  END IF;
END $$;

-- Create default calorie goals for the user
INSERT INTO public.calorie_goals (user_id, daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_water_target_ml)
SELECT 
  id as user_id,
  2000, -- daily calorie target
  150,  -- protein in grams
  250,  -- carbs in grams
  67,   -- fat in grams
  2000  -- water in ml
FROM auth.users 
WHERE id = auth.uid()
ON CONFLICT (user_id) DO NOTHING;
"@

    $workoutPlanSQL | Out-File -FilePath "05_create_workout_plan.sql" -Encoding UTF8
    Write-Host "✅ Created: 05_create_workout_plan.sql" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "📋 Next Steps:" -ForegroundColor Yellow
    Write-Host "1. Go to your Supabase Dashboard → SQL Editor" -ForegroundColor White
    Write-Host "2. Run the SQL files in this order:" -ForegroundColor White
    Write-Host "   - 01_create_tables.sql" -ForegroundColor Cyan
    Write-Host "   - 02_enable_rls.sql" -ForegroundColor Cyan
    Write-Host "   - 03_create_triggers.sql" -ForegroundColor Cyan
    Write-Host "   - 04_insert_exercises.sql" -ForegroundColor Cyan
    Write-Host "   - 05_create_workout_plan.sql" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "3. Test your Health page: http://localhost:8081/health" -ForegroundColor Green
    Write-Host ""
    
} else {
    Write-Host "✅ Supabase CLI found! Using automated setup..." -ForegroundColor Green
    Write-Host ""
    
    # Try to run the migration
    Write-Host "Running database migration..." -ForegroundColor Yellow
    try {
        cd supabase
        supabase db reset
        Write-Host "✅ Database migration completed successfully!" -ForegroundColor Green
    } catch {
        Write-Host "❌ Migration failed. Please run manually using the SQL files above." -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "🎉 Setup complete! Check the generated SQL files above." -ForegroundColor Green
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

