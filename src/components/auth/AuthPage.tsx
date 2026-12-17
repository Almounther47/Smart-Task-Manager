import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../hooks/useAuth';
import { AuthShowcase } from './AuthShowcase';
import { AuthForm } from './AuthForm';

/** Full-screen loading while the session is being restored. */
export function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

/** Wraps protected screens; guests get bounced to sign-in. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore();
  const location = useLocation();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/auth/sign-in" state={{ from: location }} replace />;
  return <>{children}</>;
}

/** Auth pages: if already signed in, skip straight to the dashboard. */
export function RedirectIfAuthed({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore();
  if (loading) return <FullScreenLoader />;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center p-8">
        <AuthForm mode={mode} />
      </div>
      <AuthShowcase />
    </div>
  );
}
