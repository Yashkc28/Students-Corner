# StudyFlow Backend Setup & Integration

This project has been fully upgraded to integrate with **Supabase**, providing real authentication, a PostgreSQL database, Row Level Security (RLS), and a seamless API.

Since credentials for your specific Supabase environment were not provided, testing is currently blocked until you insert your keys. Follow these exact steps to complete the setup and run the application.

## Step 1: Create a Supabase Project
1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Under **Project Settings > API**, copy your **Project URL** and **anon public key**.

## Step 2: Configure the Application
1. Open the file `supabase-api.js`.
2. Find the configuration block at the top:
   ```javascript
   const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL'
   const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'
   ```
3. Replace the placeholder strings with your actual keys.

## Step 3: Initialize the Database Schema
1. Open your Supabase project dashboard.
2. Navigate to the **SQL Editor** in the left sidebar.
3. Click "New query".
4. Copy the entire contents of `schema.sql` (found in your project directory) and paste it into the editor.
5. Click **Run**. This will create the required tables, establish foreign keys, enable Row Level Security (RLS) for privacy, and create a trigger to auto-create user preferences on sign up.

## Step 4: Authentication Setup
1. In the Supabase dashboard, go to **Authentication > Providers**.
2. By default, Email/Password sign-in is enabled. If you want users to verify their emails, keep "Confirm email" enabled. For easier testing, you can disable "Confirm email" temporarily.
3. In `index.html`, a new **Authentication Modal** handles the sign-up and sign-in flows. It will automatically pop up when you open the application unauthenticated.

## Step 5: Test the Integration
Once your keys are in place and the SQL schema is executed:
1. Host the project using a local server (e.g. VS Code Live Server, `python -m http.server`, etc.).
2. Navigate to the app. The Authentication modal will appear.
3. Click "Sign up" to create an account.
4. Verify that tasks, courses, and exams are persisted to the database and survive a page refresh!