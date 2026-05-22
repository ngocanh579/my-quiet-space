import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { SignedImage } from "@/components/SignedImage";
import { listPosts, type Post } from "@/lib/posts";
import { MOODS, moodEmoji } from "@/lib/moods";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [{ title: "Tìm & ký ức — Quiet" }] }),
  component: SearchPage,
});

function SearchPage() {
  return (
    <AppShell>
      <SearchView />
    </AppShell>
  );
}

function SearchView() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [mood, setMood] = useState<string | null>(null);

  const { data: posts } = useQuery({ queryKey: ["posts"], queryFn: listPosts });

  const onThisDay = useMemo(() => {
    if (!posts) return [];
    const now = new Date();
    return posts.filter((p) => {
      const d = new Date(p.created_at);
      const sameDay = d.getDate() === now.getDate() && d.getMonth() === now.getMonth();
      const olderYear = d.getFullYear() < now.getFullYear();
      return sameDay && olderYear;
    });
  }, [posts]);

  const filtered = useMemo(() => {
    if (!posts) return [];
    const needle = q.trim().toLowerCase();
    return posts.filter((p) => {
      if (mood && p.mood !== mood) return false;
      if (needle && !(p.caption ?? "").toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [posts, q, mood]);

  const active = q.trim() || mood;

  return (
    <div className="px-5 pt-12">
      <h1 className="mb-6 font-serif text-4xl italic">Ký ức</h1>

      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tìm theo từ khóa…"
        className="w-full rounded-2xl border border-border bg-card px-5 py-3.5 text-[14px] placeholder:text-muted-foreground focus:border-ring focus:outline-none"
      />

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        <Chip active={mood === null} onClick={() => setMood(null)}>Tất cả</Chip>
        {MOODS.map((m) => (
          <Chip key={m.value} active={mood === m.value} onClick={() => setMood(mood === m.value ? null : m.value)}>
            <span>{m.emoji}</span> <span className="text-[11px]">{m.label}</span>
          </Chip>
        ))}
      </div>

      {!active && onThisDay.length > 0 && (
        <section className="mt-10">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">Ngày này, năm xưa</p>
          <div className="space-y-4">
            {onThisDay.map((p) => <MemoryCard key={p.id} post={p} onClick={() => navigate({ to: "/post/$id", params: { id: p.id } })} />)}
          </div>
        </section>
      )}

      <section className="mt-10 pb-8">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {active ? `${filtered.length} kết quả` : "Tất cả"}
        </p>
        {filtered.length === 0 ? (
          <p className="mt-12 text-center text-sm italic text-muted-foreground">Không có gì ở đây.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate({ to: "/post/$id", params: { id: p.id } })}
                className="relative overflow-hidden rounded-xl"
              >
                <SignedImage path={p.image_url} className="aspect-square" />
                {p.mood && (
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-background/70 px-1.5 text-xs backdrop-blur">
                    {moodEmoji(p.mood)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs transition-all ${
        active ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function MemoryCard({ post, onClick }: { post: Post; onClick: () => void }) {
  const years = new Date().getFullYear() - new Date(post.created_at).getFullYear();
  return (
    <button onClick={onClick} className="flex w-full gap-4 rounded-2xl bg-card p-3 text-left">
      <SignedImage path={post.image_url} className="h-20 w-20 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-wider text-accent">{years} năm trước</p>
        <p className="mt-1 line-clamp-2 text-sm text-foreground">{post.caption ?? "(không có lời)"}</p>
      </div>
    </button>
  );
}
