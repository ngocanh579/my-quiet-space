import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { listPosts } from "@/lib/posts";
import { AppShell } from "@/components/AppShell";
import { SignedImage } from "@/components/SignedImage";
import { moodEmoji } from "@/lib/moods";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nhật ký — Quiet" },
      { name: "description", content: "Dòng thời gian riêng tư của bạn." },
    ],
  }),
  component: FeedPage,
});

function FeedPage() {
  return (
    <AppShell>
      <Feed />
    </AppShell>
  );
}

function Feed() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: posts, isLoading } = useQuery({
    queryKey: ["posts"],
    queryFn: listPosts,
    enabled: !!user,
  });

  const [displayPosts, setDisplayPosts] = useState<any[]>([]);

  // Load from cache initially
  useEffect(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("cached_posts");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.length > 0) {
            setDisplayPosts(parsed);
          }
        } catch (e) {
          console.error("Error loading posts cache", e);
        }
      }
    }
  }, []);

  // Update cache when new posts load
  useEffect(() => {
    if (posts && posts.length > 0) {
      localStorage.setItem("cached_posts", JSON.stringify(posts));
      setDisplayPosts(posts);
    }
  }, [posts]);

  return (
    <div className="px-5 pt-12">
      <header className="mb-8 slide-up">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        </p>
        <h1 className="mt-2 text-4xl font-serif italic text-foreground">Nhật ký</h1>
      </header>

      {isLoading && displayPosts.length === 0 ? (
        <div className="space-y-6">
          {[0, 1].map((i) => (
            <div key={i} className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-card" />
          ))}
        </div>
      ) : displayPosts.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-7 pb-8">
          {displayPosts.map((p, i) => (
            <article
              key={p.id}
              onClick={() => navigate({ to: "/post/$id", params: { id: p.id } })}
              className="group cursor-pointer overflow-hidden rounded-3xl bg-card shadow-[0_2px_24px_-12px_rgba(0,0,0,0.6)] transition-transform active:scale-[0.99] slide-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <SignedImage path={p.image_url} className="aspect-[4/5]" />
              <div className="p-5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <time>
                    {new Intl.DateTimeFormat("vi-VN", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(p.created_at))}
                  </time>
                  {p.mood && <span className="text-base leading-none">{moodEmoji(p.mood)}</span>}
                </div>
                {p.caption && (
                  <p className="mt-3 text-[15px] leading-relaxed text-foreground text-pretty">
                    {p.caption}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-24 flex flex-col items-center text-center fade-in">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-border">
        <span className="text-3xl">🌙</span>
      </div>
      <p className="font-serif text-2xl italic text-foreground">
        Không có ai ở đây<br />ngoài bạn.
      </p>
      <p className="mt-4 max-w-[260px] text-sm leading-relaxed text-muted-foreground">
        Bấm nút + để bắt đầu ghi lại khoảnh khắc đầu tiên.
      </p>
      <Link
        to="/create"
        className="mt-8 inline-flex rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-transform active:scale-95"
      >
        Bài đăng đầu tiên
      </Link>
    </div>
  );
}
