import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = supabaseUrl && supabasePublishableKey
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  : null;

export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'https://api.render.com/deploy/srv-dcacqe6k1f9s739i9l80?key=zntDmfab-8c').replace(/\/$/, '');
