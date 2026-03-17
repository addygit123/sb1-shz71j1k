import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  searches_2mark: number;
  searches_5mark: number;
  searches_10mark: number;
  plan_type: string;
  plan_expiry: string | null;
  daily_answers_used: number;
  daily_answers_cap: number;
  daily_reset_date: string;
  total_answers_generated: number;
  created_at: string;
}

export interface Answer {
  id: string;
  user_id: string;
  subject: string;
  topic: string;
  answer_type: string;
  education_level: string;
  include_diagram: boolean;
  answer_content: string;
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  plan_type: string;
  amount: number;
  razorpay_payment_id: string;
  payment_type: string;
  created_at: string;
}
