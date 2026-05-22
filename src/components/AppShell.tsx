import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Home, Search, User, Plus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** show bottom nav + FAB */
  chrome?: boolean;
}

export function AppShell({ children, chrome = true }: Props) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="relative min-h-screen pb-24">
      <div key={path} className="fade-in">{children}</div>

      {chrome && (
        <>
          {/* Floating create button */}
          <Link
            to="/create"
            className="fixed bottom-24 right-1/2 z-30 flex h-14 w-14 translate-x-[calc(240px-28px)] items-center justify-center rounded-full bg-accent text-accent-foreground shadow-[0_8px_30px_-4px_rgba(0,0,0,0.6)] transition-transform active:scale-95"
            aria-label="Tạo bài đăng"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} />
          </Link>

          {/* Bottom nav */}
          <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[480px] border-t border-border bg-background/85 backdrop-blur-xl">
            <div className="flex items-center justify-around px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
              <NavItem to="/" icon={<Home className="h-5 w-5" />} active={path === "/"} label="Nhật ký" />
              <NavItem to="/search" icon={<Search className="h-5 w-5" />} active={path.startsWith("/search")} label="Tìm" />
              <NavItem to="/profile" icon={<User className="h-5 w-5" />} active={path.startsWith("/profile")} label="Tôi" />
            </div>
          </nav>
        </>
      )}
    </div>
  );
}

function NavItem({ to, icon, active, label }: { to: string; icon: ReactNode; active: boolean; label: string }) {
  return (
    <Link
      to={to}
      className={`flex flex-col items-center gap-1 px-3 py-1 text-[10px] tracking-wide transition-colors ${
        active ? "text-foreground" : "text-muted-foreground"
      }`}
    >
      <span className={`transition-transform ${active ? "scale-110" : ""}`}>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
