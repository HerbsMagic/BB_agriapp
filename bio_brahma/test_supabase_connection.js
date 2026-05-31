import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || supabaseUrl === 'your_supabase_project_url_here') {
  console.error("❌ Missing or invalid NEXT_PUBLIC_SUPABASE_URL in .env.local");
  process.exit(1);
}

if (!supabaseAnonKey || supabaseAnonKey === 'your_supabase_anon_key_here') {
  console.error("❌ Missing or invalid NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  console.log("Connecting to Supabase at:", supabaseUrl);
  // Simple check to see if we can query the users table without throwing a server connection error.
  // Note: RLS might return 0 rows if we are not authenticated, but it should not return a network error.
  const { data, error } = await supabase.from('users').select('id').limit(1);

  if (error) {
    if (error.code === 'PGRST116' || error.message.includes('relation "public.users" does not exist')) {
        console.error("❌ Connected to Supabase, but the 'users' table does not exist. Did you run the supabase_schema.sql script in the SQL editor?");
    } else {
        console.error("❌ Connection failed with error:", error.message);
    }
  } else {
    console.log("✅ Successfully connected to Supabase and verified schema!");
    console.log("Data returned (expecting 0 rows due to RLS if no users, or 1 row):", data);
  }
}

testConnection();
