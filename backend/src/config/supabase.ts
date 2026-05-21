import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import ws from 'ws';

// Load .env from the backend directory
const backendRoot = path.resolve(__dirname, '../../');
const envPath = path.resolve(backendRoot, '.env');
dotenv.config({ path: envPath });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('--- Backend Supabase Config ---');
console.log('Backend Root:', backendRoot);
console.log('Loading .env from:', envPath);
console.log('SUPABASE_URL:', supabaseUrl ? 'FOUND' : 'MISSING');
console.log('SUPABASE_ANON_KEY:', supabaseAnonKey ? 'FOUND' : 'MISSING');
console.log('SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? 'FOUND' : 'MISSING');
console.log('-------------------------------');

// Use placeholders only if keys are missing to avoid createClient throwing
const finalUrl = supabaseUrl || 'https://placeholder.supabase.co';
const finalAnon = supabaseAnonKey || 'placeholder';
const finalService = supabaseServiceKey || 'placeholder';

// Client for general auth/anon access
export const supabase = createClient(finalUrl, finalAnon, {
  auth: {
    persistSession: false,
  },
  global: {
    fetch: (...args) => fetch(...args),
  },
  realtime: {
    transport: ws as any,
  }
});

// Admin client for service role operations (e.g. cron jobs)
export const supabaseAdmin = createClient(finalUrl, finalService, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: {
    fetch: (...args) => fetch(...args),
  },
  realtime: {
    transport: ws as any,
  }
});
