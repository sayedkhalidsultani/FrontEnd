import { useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/Shared/Store";

export default function AuthGuard({ children }) {
  const token = useAuthStore((s) => s.accessToken);
  const accessExpires = useAuthStore((s) => s.accessExpires);

  const isAuth =
    !!token &&
    (!accessExpires || new Date(accessExpires).getTime() > Date.now());

  const location = useLocation();
  const navigate = useNavigate();

  const navigatingRef = useRef(false);
  const lastDecisionRef = useRef(null);

  const desiredTarget = useMemo(() => {
    const path = location.pathname;
    const onLogin = path === "/login";

    if (!isAuth && !onLogin) return "/login";
    if (isAuth && onLogin) return "/dashboard";
    return null;
  }, [isAuth, location.pathname]);

  useEffect(() => {
    if (!desiredTarget) {
      lastDecisionRef.current = null;
      return;
    }
    if (lastDecisionRef.current === desiredTarget) return;

    const currentPath = location.pathname;
    if (currentPath === desiredTarget) {
      lastDecisionRef.current = null;
      return;
    }
    if (navigatingRef.current) return;

    navigatingRef.current = true;
    lastDecisionRef.current = desiredTarget;

    Promise.resolve().then(() => {
      navigate(desiredTarget, { replace: true });
      navigatingRef.current = false;
    });
  }, [desiredTarget, location.pathname, navigate]);

  // ⛔ Don't show anything if we're navigating
  if (desiredTarget) return null;

  // ✅ Only render children when allowed
  return <>{children}</>;
}
