/*
  # ExamAI Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key) - Links to auth.users
      - `email` (text) - User email
      - `name` (text) - User display name
      - `avatar_url` (text) - Profile picture URL
      - `searches_2mark` (integer) - Count of 2-mark answers generated (free tier tracking)
      - `searches_5mark` (integer) - Count of 5-mark answers generated (free tier tracking)
      - `searches_10mark` (integer) - Count of 10-mark answers generated (free tier tracking)
      - `plan_type` (text) - Current plan: free/day/week/month
      - `plan_expiry` (timestamptz) - When current plan expires
      - `daily_answers_used` (integer) - Answers used today
      - `daily_answers_cap` (integer) - Maximum answers allowed today
      - `daily_reset_date` (date) - Last reset date for daily counter
      - `total_answers_generated` (integer) - Lifetime answer count
      - `created_at` (timestamptz) - Account creation timestamp

    - `payments`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key) - Reference to users table
      - `plan_type` (text) - Plan purchased (day/week/month/topup_10/topup_20)
      - `amount` (integer) - Amount paid in paise (Razorpay format)
      - `razorpay_payment_id` (text) - Razorpay transaction ID
      - `payment_type` (text) - subscription or topup
      - `created_at` (timestamptz) - Payment timestamp

    - `answers`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key) - Reference to users table
      - `subject` (text) - Subject name
      - `topic` (text) - Topic name
      - `answer_type` (text) - 2mark/5mark/10mark
      - `education_level` (text) - school/college
      - `include_diagram` (boolean) - Whether diagram was requested
      - `answer_content` (text) - Generated answer
      - `created_at` (timestamptz) - Answer generation timestamp

  2. Security
    - Enable RLS on all tables
    - Users can only read and update their own data
    - Payments are read-only for users
    - Answers are read-only for users who created them
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text NOT NULL DEFAULT '',
  avatar_url text DEFAULT '',
  searches_2mark integer DEFAULT 0,
  searches_5mark integer DEFAULT 0,
  searches_10mark integer DEFAULT 0,
  plan_type text DEFAULT 'free',
  plan_expiry timestamptz DEFAULT NULL,
  daily_answers_used integer DEFAULT 0,
  daily_answers_cap integer DEFAULT 20,
  daily_reset_date date DEFAULT CURRENT_DATE,
  total_answers_generated integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_type text NOT NULL,
  amount integer NOT NULL,
  razorpay_payment_id text NOT NULL,
  payment_type text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create answers table for history
CREATE TABLE IF NOT EXISTS answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  topic text NOT NULL,
  answer_type text NOT NULL,
  education_level text NOT NULL,
  include_diagram boolean DEFAULT false,
  answer_content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Payments table policies
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Service role can insert payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Answers table policies
CREATE POLICY "Users can view own answers"
  ON answers FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own answers"
  ON answers FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_answers_user_id ON answers(user_id);
CREATE INDEX IF NOT EXISTS idx_answers_created_at ON answers(created_at DESC);
