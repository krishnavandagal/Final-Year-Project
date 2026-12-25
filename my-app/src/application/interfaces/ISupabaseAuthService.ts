export interface SupabaseAuthUser {
  id: string;
  email: string;
  emailConfirmed: boolean;
}

export interface SupabaseAuthSessionInfo {
  accessToken: string;
  refreshToken: string;
  expiresAt: number | null;
  expiresIn: number | null;
}

export interface SupabaseSignInResult {
  authenticated: boolean;
  errorMessage?: string;
  user?: SupabaseAuthUser;
  session?: SupabaseAuthSessionInfo;
}

/**
 * Port for authenticating users against Supabase Auth (`auth.users`).
 */
export interface ISupabaseAuthService {
  signInWithPassword(email: string, password: string): Promise<SupabaseSignInResult>;
}
