import type { User } from '@supabase/supabase-js';
import { createClient } from './supabase/server';
import type { Profile } from './types';

export interface AuthSession {
  user: User | null;
  profile: Profile | null;
  isConfigured: boolean;
}

export async function getAuthSession(): Promise<AuthSession> {
  const supabase = await createClient();
  if (!supabase) {
    return { user: null, profile: null, isConfigured: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, isConfigured: true };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  return {
    user,
    profile: (profile as Profile | null) ?? null,
    isConfigured: true,
  };
}
