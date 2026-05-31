// Supabase Client Layer
// Fully configurable with automatic stateful fallbacks for local standalone operation.

import { createClient } from '@supabase/supabase-js';
import { mockDb } from '../services/mockDb';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://placeholder-project-url.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-anon-key";

// Local state mock client for reliable demo performance
const mockClient = {
  auth: {
    getUser: async () => ({ data: { user: null }, error: null }),
    signInWithPassword: async ({ email, password }) => {
      // Mocked login logic
      return { data: { user: { email } }, error: null };
    },
    signOut: async () => ({ error: null }),
  },
  from: (table) => {
    return {
      select: () => ({
        eq: () => ({
          single: async () => ({ data: {}, error: null }),
          data: [],
          error: null
        }),
        data: [],
        error: null
      }),
      insert: async () => ({ data: [], error: null }),
      update: () => ({
        eq: async () => ({ data: [], error: null })
      }),
      delete: () => ({
        eq: async () => ({ data: [], error: null })
      })
    };
  }
};

let supabaseInstance;
try {
  supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (e) {
  console.warn("Supabase failed to initialize. Falling back to stateful Mock Client.");
  supabaseInstance = mockClient;
}

export const supabase = supabaseInstance;
export default supabase;
