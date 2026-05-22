import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Home, Search, User, Plus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, type ReactNode, useRef, useState } from "react";

interface Props {
  children: ReactNode;
  /** show bottom nav + FAB */
  chrome?: boolean;
}

export function AppShell({ children, chrome = true }: Props) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  // 1. State and Refs for Pull to Refresh
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const isPulling = useRef(false);

  // 2. Offline Status
  const [isOnline, setIsOnline] = useState(true);

  // 3. Android Back Button press tracker
  const lastBackPress = useRef<number>(0);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  // Handle Online/Offline Status
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Handle StatusBar Styling
  useEffect(() => {
    if (typeof window === "undefined") return;
    import("@capacitor/core").then(({ Capacitor }) => {
      if (Capacitor.isNativePlatform()) {
        import("@capacitor/status-bar").then(({ StatusBar, Style }) => {
          StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
          StatusBar.setBackgroundColor({ color: "#16140f" }).catch(() => {});
        });
      }
    }).catch(() => {});
  }, []);

  // Handle Android Back Button
  useEffect(() => {
    if (typeof window === "undefined") return;
    let backListener: any = null;

    import("@capacitor/app").then(({ App }) => {
      backListener = App.addListener("backButton", () => {
        const currentPath = window.location.pathname;
        if (currentPath === "/" || currentPath === "/auth") {
          const now = Date.now();
          if (now - lastBackPress.current < 2000) {
            App.exitApp();
          } else {
            lastBackPress.current = now;
            import("sonner").then(({ toast }) => {
              toast.info("Chạm lần nữa để thoát ứng dụng", {
                position: "bottom-center",
                duration: 2000,
              });
            });
          }
        } else {
          // Go back naturally using browser history
          window.history.back();
        }
      });
    }).catch(() => {});

    return () => {
      if (backListener) {
        backListener.then((l: any) => l.remove()).catch(() => {});
      }
    };
  }, []);

  // Handle Auto Update & Version Invalidation on Resume
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkVersion = async () => {
      try {
        const res = await fetch("/version.json?cb=" + Date.now());
        if (!res.ok) return;
        const data = await res.json();
        const currentVersion = localStorage.getItem("app_version");
        if (data.version && currentVersion && data.version !== currentVersion) {
          localStorage.setItem("app_version", data.version);
          window.location.reload();
        } else if (data.version && !currentVersion) {
          localStorage.setItem("app_version", data.version);
        }
      } catch (e) {
        console.error("Failed to check app version", e);
      }
    };

    checkVersion();

    let resumeListener: any = null;
    import("@capacitor/app").then(({ App }) => {
      resumeListener = App.addListener("appStateChange", ({ isActive }) => {
        if (isActive) {
          checkVersion();
        }
      });
    }).catch(() => {});

    return () => {
      if (resumeListener) {
        resumeListener.then((l: any) => l.remove()).catch(() => {});
      }
    };
  }, []);

  // Handle Touch Events for Pull to Refresh (Chrome pages only)
  useEffect(() => {
    if (typeof window === "undefined" || !chrome) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (window.scrollY === 0 && !refreshing) {
        startY.current = e.touches[0].clientY;
        isPulling.current = true;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isPulling.current) return;
      const currentY = e.touches[0].clientY;
      const diff = currentY - startY.current;

      if (diff > 0 && window.scrollY === 0) {
        const dist = Math.min(80, diff * 0.4);
        setPullDistance(dist);
        if (e.cancelable) e.preventDefault();
      }
    };

    const handleTouchEnd = () => {
      if (!isPulling.current) return;
      isPulling.current = false;
      
      if (pullDistance >= 50) {
        setRefreshing(true);
        setTimeout(() => {
          window.location.reload();
        }, 800);
      } else {
        setPullDistance(0);
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: false });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [pullDistance, chrome, refreshing]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div 
      className="relative min-h-screen pb-24"
      style={chrome ? { transform: `translateY(${pullDistance}px)`, transition: isPulling.current ? "none" : "transform 0.2s ease" } : {}}
    >
      {/* Offline banner */}
      {!isOnline && (
        <div className="offline-banner">
          Đang ngoại tuyến. Một số tính năng có thể bị hạn chế.
        </div>
      )}

      {/* Pull to Refresh Indicator */}
      {chrome && (
        <div 
          className="ptr-indicator"
          style={{ 
            transform: `translateY(${-50 + Math.min(50, pullDistance)}px)`, 
            opacity: Math.min(1, pullDistance / 40)
          }}
        >
          <span className="ptr-indicator-text">
            <span className={refreshing ? "ptr-spinning" : ""}>🌙</span>
            {refreshing ? "Đang tải lại..." : pullDistance >= 50 ? "Thả để làm mới" : "Kéo để làm mới"}
          </span>
        </div>
      )}

      <div key={path} className="fade-in">{children}</div>

      {chrome && (
        <>
          {/* Floating create button */}
          <Link
            to="/create"
            className="fab-button"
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
