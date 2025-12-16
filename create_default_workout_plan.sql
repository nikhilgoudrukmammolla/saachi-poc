-- SQL script to create the default workout plan
-- Run this in your Supabase SQL Editor after the migration is applied

-- First, create a default workout plan for the current user
-- Replace 'YOUR_USER_ID_HERE' with your actual user ID from auth.users table
-- Or remove the user_id filter to create it for all users

-- Create the main workout plan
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

-- Display the created workout plan
SELECT 
  wp.name as plan_name,
  wp.description,
  wd.day_number,
  wd.day_name,
  wd.focus_areas,
  wd.notes,
  e.name as exercise_name,
  e.body_part,
  we.sets,
  we.reps,
  we.rest_time
FROM public.workout_plans wp
JOIN public.workout_days wd ON wp.id = wd.workout_plan_id
JOIN public.workout_exercises we ON wd.id = we.workout_day_id
JOIN public.exercises e ON we.exercise_id = e.id
WHERE wp.user_id = auth.uid()
ORDER BY wd.day_number, we.order_index;

