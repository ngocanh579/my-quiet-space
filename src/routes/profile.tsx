import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { listPosts } from "@/lib/posts";
import { MOODS, moodEmoji } from "@/lib/moods";
import { LogOut } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Tôi — Quiet" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <AppShell>
      <Profile />
    </AppShell>
  );
}

function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: posts } = useQuery({ queryKey: ["posts"], queryFn: listPosts });

  const stats = useMemo(() => {
    if (!posts) return { total: 0, days: 0, moodCount: new Map<string, number>() };
    const days = new Set(posts.map((p) => p.created_at.slice(0, 10))).size;
    const moodCount = new Map<string, number>();
    posts.forEach((p) => {
      if (p.mood) moodCount.set(p.mood, (moodCount.get(p.mood) ?? 0) + 1);
    });
    return { total: posts.length, days, moodCount };
  }, [posts]);

  const display = user?.email?.split("@")[0] ?? "bạn";
  const initial = display.charAt(0).toUpperCase();

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  return (
    <div className="px-5 pt-12">
      <header className="flex flex-col items-center text-center fade-in">
        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-border bg-card font-serif text-3xl text-foreground">
          {initial}
        </div>
        <h1 className="mt-4 font-serif text-2xl italic">{display}</h1>
        <p className="mt-1 text-xs text-muted-foreground">{user?.email}</p>
      </header>

      <div className="mt-10 grid grid-cols-2 gap-3 slide-up">
        <Stat label="Bài đăng" value={stats.total} />
        <Stat label="Ngày đã ghi" value={stats.days} />
      </div>

      <section className="mt-10">
        <p className="mb-4 text-xs uppercase tracking-[0.2em] text-muted-foreground">Cảm xúc</p>
        <div className="grid grid-cols-3 gap-3">
          {MOODS.map((m) => (
            <div key={m.value} className="flex flex-col items-center rounded-2xl bg-card p-4">
              <span className="text-2xl">{m.emoji}</span>
              <span className="mt-2 font-serif text-lg">{stats.moodCount.get(m.value) ?? 0}</span>
              <span className="text-[10px] text-muted-foreground">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <p className="mb-4 text-xs uppercase tracking-[0.2em] text-muted-foreground">Hoạt động gần đây</p>
        <div className="space-y-2">
          {posts?.slice(0, 8).map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl bg-card/50 px-4 py-3">
              <span className="text-sm text-muted-foreground">
                {new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "short" }).format(new Date(p.created_at))}
              </span>
              <span className="text-base">{moodEmoji(p.mood)}</span>
            </div>
          ))}
        </div>
      </section>

      <button
        onClick={signOut}
        className="mt-12 flex w-full items-center justify-center gap-2 rounded-2xl border border-border py-3.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <LogOut className="h-4 w-4" /> Đăng xuất
      </button>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-card p-5 text-center">
      <p className="font-serif text-4xl text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
