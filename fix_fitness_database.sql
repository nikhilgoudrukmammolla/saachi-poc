-- Fix Fitness Database Issues
-- Run this script in your Supabase SQL Editor to resolve the 403/406 errors

-- First, let's drop and recreate the RLS policies to ensure they work correctly
DROP POLICY IF EXISTS "Users can view their own fitness profile" ON public.fitness_profiles;
DROP POLICY IF EXISTS "Users can update their own fitness profile" ON public.fitness_profiles;
DROP POLICY IF EXISTS "Users can insert their own fitness profile" ON public.fitness_profiles;

DROP POLICY IF EXISTS "Users can view their own workout plans" ON public.workout_plans;
DROP POLICY IF EXISTS "Users can create their own workout plans" ON public.workout_plans;
DROP POLICY IF EXISTS "Users can update their own workout plans" ON public.workout_plans;
DROP POLICY IF EXISTS "Users can delete their own workout plans" ON public.workout_plans;

DROP POLICY IF EXISTS "Users can view their own calorie goals" ON public.calorie_goals;
DROP POLICY IF EXISTS "Users can update their own calorie goals" ON public.calorie_goals;
DROP POLICY IF EXISTS "Users can insert their own calorie goals" ON public.calorie_goals;

DROP POLICY IF EXISTS "Users can view their own diet logs" ON public.diet_logs;
DROP POLICY IF EXISTS "Users can create their own diet logs" ON public.diet_logs;
DROP POLICY IF EXISTS "Users can update their own diet logs" ON public.diet_logs;
DROP POLICY IF EXISTS "Users can delete their own diet logs" ON public.diet_logs;

DROP POLICY IF EXISTS "Users can view their own water logs" ON public.water_logs;
DROP POLICY IF EXISTS "Users can create their own water logs" ON public.water_logs;
DROP POLICY IF EXISTS "Users can update their own water logs" ON public.water_logs;
DROP POLICY IF EXISTS "Users can delete their own water logs" ON public.water_logs;

-- Recreate RLS policies with proper auth.uid() checks
CREATE POLICY "Users can view their own fitness profile" ON public.fitness_profiles 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own fitness profile" ON public.fitness_profiles 
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own fitness profile" ON public.fitness_profiles 
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Workout plans policies
CREATE POLICY "Users can view their own workout plans" ON public.workout_plans 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own workout plans" ON public.workout_plans 
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own workout plans" ON public.workout_plans 
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own workout plans" ON public.workout_plans 
FOR DELETE USING (auth.uid() = user_id);

-- Calorie goals policies
CREATE POLICY "Users can view their own calorie goals" ON public.calorie_goals 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own calorie goals" ON public.calorie_goals 
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own calorie goals" ON public.calorie_goals 
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Diet logs policies
CREATE POLICY "Users can view their own diet logs" ON public.diet_logs 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own diet logs" ON public.diet_logs 
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own diet logs" ON public.diet_logs 
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own diet logs" ON public.diet_logs 
FOR DELETE USING (auth.uid() = user_id);

-- Water logs policies
CREATE POLICY "Users can view their own water logs" ON public.water_logs 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own water logs" ON public.water_logs 
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own water logs" ON public.water_logs 
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own water logs" ON public.water_logs 
FOR DELETE USING (auth.uid() = user_id);

-- Add missing exercises that are referenced in the default workout plan
INSERT INTO public.exercises (name, category, body_part, equipment, instructions) VALUES
-- Additional chest exercises
('Dumbbell Chest Flies (Side)', 'chest', 'outer_chest', 'dumbbell', 'Lie on bench, arms extended to sides, bring together'),
('Dumbbell Chest Flies (Down/Decline)', 'chest', 'lower_chest', 'dumbbell', 'Lie on decline bench, arms extended to sides, bring together'),
('Push-ups (Wide)', 'chest', 'outer_chest', 'bodyweight', 'Wide hand placement push-ups'),
('Dumbbell Pullovers', 'chest', 'upper_chest', 'dumbbell', 'Lie on bench, hold dumbbell overhead, pull to chest'),
('Dumbbell Narrow Grip Chest Flies', 'chest', 'inner_chest', 'dumbbell', 'Narrow grip chest flies for inner chest focus'),
('Dumbbell Close-Grip Press', 'chest', 'inner_chest', 'dumbbell', 'Close grip dumbbell press for inner chest'),

-- Additional back exercises
('Dumbbell Reverse Flys', 'back', 'rear_deltoids', 'dumbbell', 'Bend over, raise dumbbells to sides'),
('Narrow Grip Bent Over Rows', 'back', 'middle_back', 'dumbbell', 'Bent over rows with narrow grip'),

-- Additional bicep exercises
('Concentration Curls', 'arms', 'biceps', 'dumbbell', 'Sit, rest elbow on thigh, curl dumbbell'),
('Wide Bicep Curls', 'arms', 'biceps', 'dumbbell', 'Wide grip bicep curls'),

-- Additional tricep exercises
('Dumbbell Skull Crushers', 'arms', 'triceps', 'dumbbell', 'Lie on bench, hold dumbbell overhead, lower behind head'),

-- Additional shoulder exercises
('Bench Hand Raises (Left/Right)', 'shoulders', 'side_deltoid', 'dumbbell', 'Alternate left and right hand raises'),
('Bent Lateral Raises', 'shoulders', 'rear_deltoid', 'dumbbell', 'Bend over, raise dumbbells to sides'),
('Upright Row', 'shoulders', 'trapezius', 'dumbbell', 'Stand straight, pull dumbbells up to chin'),
('Heavy Lift Up Shoulder', 'shoulders', 'overall_shoulder', 'dumbbell', 'Heavy shoulder press with controlled movement'),

-- Additional abs exercises
('Twisters', 'abs', 'obliques', 'bodyweight', 'Russian twists for oblique development'),
('Hollow Hold', 'abs', 'core', 'bodyweight', 'Lie on back, lift legs and shoulders off ground'),
('Toe Touches', 'abs', 'upper_abs', 'bodyweight', 'Lie on back, reach toes with hands')

ON CONFLICT (name) DO NOTHING;

-- Create a function to ensure default calorie goals exist for users
CREATE OR REPLACE FUNCTION ensure_default_calorie_goals()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.calorie_goals (user_id, daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_water_target_ml)
  VALUES (NEW.id, 2000, 150, 250, 67, 2000)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create default calorie goals for new users
DROP TRIGGER IF EXISTS create_default_calorie_goals ON auth.users;
CREATE TRIGGER create_default_calorie_goals
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION ensure_default_calorie_goals();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.fitness_profiles TO authenticated;
GRANT ALL ON public.workout_plans TO authenticated;
GRANT ALL ON public.workout_days TO authenticated;
GRANT ALL ON public.exercises TO authenticated;
GRANT ALL ON public.workout_exercises TO authenticated;
GRANT ALL ON public.diet_logs TO authenticated;
GRANT ALL ON public.water_logs TO authenticated;
GRANT ALL ON public.calorie_goals TO authenticated;

-- Create default calorie goals for existing users who don't have them
INSERT INTO public.calorie_goals (user_id, daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_water_target_ml)
SELECT 
  id as user_id,
  2000, -- daily calorie target
  150,  -- protein in grams
  250,  -- carbs in grams
  67,   -- fat in grams
  2000  -- water in ml
FROM auth.users 
WHERE id NOT IN (SELECT user_id FROM public.calorie_goals)
ON CONFLICT (user_id) DO NOTHING;

-- Display success message
SELECT 'Fitness database issues fixed successfully!' as status;
