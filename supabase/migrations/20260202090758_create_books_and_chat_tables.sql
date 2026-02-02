/*
  # Create Book Exchange Platform Schema

  ## Overview
  This migration creates the core database schema for an online book exchange platform
  where users can list books, browse available books, and chat with other users.

  ## New Tables
  
  ### 1. `books` table
  - `id` (uuid, primary key) - Unique identifier for each book
  - `user_id` (uuid, foreign key) - Owner of the book (references auth.users)
  - `title` (text) - Book title
  - `author` (text) - Book author name
  - `category` (text) - Book category/genre
  - `condition` (text) - Book condition (New, Like New, Good, Fair)
  - `description` (text) - Detailed description of the book
  - `image_url` (text) - URL to book cover image
  - `status` (text) - Book availability status (available, exchanged, sold)
  - `created_at` (timestamptz) - When the book was listed
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. `conversations` table
  - `id` (uuid, primary key) - Unique conversation identifier
  - `book_id` (uuid, foreign key) - The book being discussed
  - `requester_id` (uuid, foreign key) - User requesting the book
  - `owner_id` (uuid, foreign key) - Owner of the book
  - `created_at` (timestamptz) - When conversation started
  
  ### 3. `messages` table
  - `id` (uuid, primary key) - Unique message identifier
  - `conversation_id` (uuid, foreign key) - Parent conversation
  - `sender_id` (uuid, foreign key) - User who sent the message
  - `content` (text) - Message content
  - `created_at` (timestamptz) - When message was sent

  ## Security
  - Enable RLS on all tables
  - Books: Users can view all books, but only modify their own
  - Conversations: Users can only view conversations they're part of
  - Messages: Users can only view/send messages in their conversations
*/

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  author text NOT NULL,
  category text NOT NULL,
  condition text NOT NULL DEFAULT 'Good',
  description text DEFAULT '',
  image_url text DEFAULT '',
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES books(id) ON DELETE CASCADE NOT NULL,
  requester_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(book_id, requester_id, owner_id)
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_books_user_id ON books(user_id);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_conversations_book_id ON conversations(book_id);
CREATE INDEX IF NOT EXISTS idx_conversations_requester_id ON conversations(requester_id);
CREATE INDEX IF NOT EXISTS idx_conversations_owner_id ON conversations(owner_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);

-- Enable Row Level Security
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Books policies
CREATE POLICY "Anyone can view available books"
  ON books FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own books"
  ON books FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own books"
  ON books FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own books"
  ON books FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Conversations policies
CREATE POLICY "Users can view their own conversations"
  ON conversations FOR SELECT
  TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = owner_id);

CREATE POLICY "Users can create conversations"
  ON conversations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

-- Messages policies
CREATE POLICY "Users can view messages in their conversations"
  ON messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.requester_id = auth.uid() OR conversations.owner_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their conversations"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = conversation_id
      AND (conversations.requester_id = auth.uid() OR conversations.owner_id = auth.uid())
    )
  );