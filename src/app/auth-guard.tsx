import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore, type AuthUser } from "@/store/auth.store";
import { useUIStore } from "@/store/ui.store";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  // `?preview` lets signed-in users view the page (used by the sidebar's Authentication links).
  if (isAuthenticated && !new URLSearchParams(location.search).has("preview")) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
    return <Navigate to={from ?? "/dashboard"} replace />;
  }

  return <>{children}</>;
}

export function RoleGuard({
  roles,
  children,
}: {
  roles: AuthUser["role"][];
  children: React.ReactNode;
}) {
  const role = useAuthStore((s) => s.user?.role);

  if (!role || !roles.includes(role)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}

/** Sends first-time visitors to the introduction and design-pack picker. */
export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const onboarded = useUIStore((s) => s.onboarded);

  if (!onboarded) return <Navigate to="/welcome" replace />;

  return <>{children}</>;
}
