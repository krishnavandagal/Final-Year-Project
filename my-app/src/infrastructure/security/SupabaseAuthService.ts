import { createClient } from "@supabase/supabase-js";
import {
  ISupabaseAuthService,
  SupabaseSignInResult,
} from "@/application/interfaces/ISupabaseAuthService";

function getSupabaseAuthConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey || supabaseKey.includes("YOUR_ACTUAL")) {
    throw new Error(
      "Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in my-app/.env.local."
    );
  }

  return { supabaseUrl, supabaseKey };
}

/**
 * Server-side Supabase Auth adapter calling `auth.signInWithPassword()`
 * against Supabase's built-in `auth.users` store.
 */
export class SupabaseAuthService implements ISupabaseAuthService {
  public async signInWithPassword(
    email: string,
    password: string
  ): Promise<SupabaseSignInResult> {
    const { supabaseUrl, supabaseKey } = getSupabaseAuthConfig();

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      const normalized = error.message.toLowerCase();
      if (normalized.includes("email not confirmed")) {
        return {
          authenticated: false,
          errorMessage: "Please verify your email address before signing in.",
        };
      }
      return {
        authenticated: false,
        errorMessage: "Invalid email or password.",
      };
    }

    if (!data.user || !data.user.email) {
      return {
        authenticated: false,
        errorMessage: "Invalid email or password.",
      };
    }

    return {
      authenticated: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        emailConfirmed: Boolean(data.user.email_confirmed_at),
      },
      session: data.session
        ? {
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
            expiresAt: data.session.expires_at ?? null,
            expiresIn: data.session.expires_in ?? null,
          }
        : undefined,
    };
  }
}
