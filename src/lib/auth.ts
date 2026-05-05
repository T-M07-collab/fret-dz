// ============================================================
// FRET-DZ Auth — Supabase Auth (real JWT sessions)
// ============================================================
import { supabase, type Profile } from './supabase';
import { getProfile } from './db';

export const auth = {
  // Get current session synchronously from Supabase cache
  getSession() {
    // Supabase manages JWT in cookies/localStorage internally
    return supabase.auth.getSession();
  },

  // Get current user profile (async)
  async getCurrentUser(): Promise<Profile | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    return getProfile(user.id);
  },

  // Sign in with email + password
  async login(email: string, password: string): Promise<Profile> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Login failed');
    const profile = await getProfile(data.user.id);
    if (!profile) throw new Error('Profile not found. Please contact support.');
    return profile;
  },

  // Create account — Supabase Auth + profile row via trigger
  async register(data: {
    email: string;
    password: string;
    full_name: string;
    role: 'company' | 'driver';
    company_name?: string;
    phone?: string;
    wilaya_id?: number;
    trade_register?: string;
    driver_license?: string;
    vehicle_type?: string;
  }): Promise<Profile> {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          role: data.role,
          company_name: data.company_name ?? null,
          phone: data.phone ?? null,
          wilaya_id: data.wilaya_id ?? null,
          trade_register: data.trade_register ?? null,
          driver_license: data.driver_license ?? null,
          vehicle_type: data.vehicle_type ?? null,
        },
      },
    });
    if (error) throw new Error(error.message);
    if (!authData.user) throw new Error('Registration failed');

    // Wait briefly for trigger to create profile, then return it
    await new Promise(r => setTimeout(r, 500));
    const profile = await getProfile(authData.user.id);
    if (!profile) {
      // Trigger may not have run — manually create profile
      const { data: created, error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: authData.user.id,
          role: data.role,
          full_name: data.full_name,
          company_name: data.company_name ?? null,
          phone: data.phone ?? null,
          wilaya_id: data.wilaya_id ?? null,
          trade_register: data.trade_register ?? null,
          driver_license: data.driver_license ?? null,
          vehicle_type: data.vehicle_type ?? null,
          verified: false,
          availability_status: data.role === 'driver' ? 'online' : 'offline',
        })
        .select()
        .single();
      if (profileError) throw new Error(profileError.message);
      return created as Profile;
    }
    return profile;
  },

  // Sign out
  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },

  // Send password reset email
  async resetPassword(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (error) throw new Error(error.message);
  },

  // Update password (after clicking reset link)
  async updatePassword(newPassword: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  },

  // Listen for auth state changes
  onAuthStateChange(cb: (user: Profile | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const profile = await getProfile(session.user.id);
        cb(profile);
      } else {
        cb(null);
      }
    });
  },
};
