# Fitness Database Setup Guide

## Issues Fixed

The health and fitness section had several database-related issues that have been resolved:

1. **RLS (Row Level Security) Policy Issues** - Users were getting 403/406 errors when trying to access their data
2. **Missing Exercises** - The default workout plan referenced exercises that didn't exist in the database
3. **Form State Management** - Diet and water dialogs weren't properly capturing form data
4. **Error Handling** - Improved error handling and user feedback

## Database Fixes Required

### Step 1: Run the Database Fix Script

1. Go to your Supabase Dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `fix_fitness_database.sql` into the editor
4. Click "Run" to execute the script

This script will:
- Fix all RLS policies to properly allow users to access their data
- Add missing exercises to the database
- Create default calorie goals for existing users
- Set up automatic calorie goal creation for new users
- Grant necessary permissions

### Step 2: Verify the Fix

After running the script, you should see:
- No more 403/406 errors when accessing fitness data
- Ability to create and view workout plans
- Ability to log diet and water entries
- Proper form functionality in all dialogs

## Component Improvements

The `Health.tsx` component has been improved with:

1. **Better Form State Management**
   - Proper form state for diet and water dialogs
   - Form validation and data capture
   - Form reset after successful submission

2. **Enhanced Error Handling**
   - Error state management
   - User-friendly error messages
   - Retry functionality

3. **Success Feedback**
   - Success messages for all operations
   - Visual feedback for user actions
   - Auto-dismissing notifications

4. **Improved Default Workout Plan**
   - Uses exercises that actually exist in the database
   - Better error handling for missing exercises
   - More robust plan creation

## Features Available

### Health Metrics Tab
- Track height, weight, age, gender
- Calculate and display BMI
- Set target weight and activity level
- Edit profile information

### Workout Tracking Tab
- Create custom workout plans
- Use the default 3-day split workout plan
- View workout days and exercises
- Track workout progress

### Diet & Water Tab
- Log food entries with nutritional information
- Track daily calorie, protein, carbs, and fat intake
- Log water consumption
- View progress towards daily goals
- See recent food and water entries

## Troubleshooting

If you still encounter issues after running the database fix:

1. **Check Browser Console** - Look for any remaining error messages
2. **Verify User Authentication** - Ensure the user is properly logged in
3. **Check Network Tab** - Look for any failed API requests
4. **Clear Browser Cache** - Sometimes cached data can cause issues

## Database Schema

The fitness system uses the following tables:
- `fitness_profiles` - User body metrics and goals
- `workout_plans` - User workout routines
- `workout_days` - Individual days within a workout plan
- `exercises` - Exercise library
- `workout_exercises` - Exercises assigned to workout days
- `diet_logs` - Food intake tracking
- `water_logs` - Water consumption tracking
- `calorie_goals` - Daily nutritional targets

All tables have proper RLS policies to ensure users can only access their own data.
