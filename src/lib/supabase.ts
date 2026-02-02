import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Book {
  id: string;
  user_id: string;
  title: string;
  author: string;
  category: string;
  condition: string;
  description: string;
  image_url: string;
  status: 'available' | 'exchanged' | 'sold';
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  book_id: string;
  requester_id: string;
  owner_id: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}
