import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash2, Check, X } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SignedImage } from "@/components/SignedImage";
import { deletePost, getPost, updatePost } from "@/lib/posts";
import { MOODS, moodEmoji, moodLabel } from "@/lib/moods";
import { toast } from "sonner";

export const Route = createFileRoute("/post/$id")({
  head: () => ({ meta: [{ title: "Bài đăng — Quiet" }] }),
  component: PostDetailPage,
});

function PostDetailPage() {
  return (
    <AppShell chrome={false}>
      <PostDetail />
    </AppShell>
  );
}

function PostDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [caption, setCaption] = useState("");
  const [mood, setMood] = useState<string | null>(null);

  const { data: post, isLoading } = useQuery({
    queryKey: ["posts", id],
    queryFn: () => getPost(id),
  });

  const save = useMutation({
    mutationFn: () => updatePost(id, { caption: caption.trim() || null, mood }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["posts", id] });
      setEditing(false);
      toast.success("Đã lưu.");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Lỗi"),
  });

  const remove = useMutation({
    mutationFn: () => deletePost(post!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Đã xóa.");
      navigate({ to: "/" });
    },
  });

  function startEdit() {
    if (!post) return;
    setCaption(post.caption ?? "");
    setMood(post.mood ?? null);
    setEditing(true);
  }

  if (isLoading || !post) {
    return <div className="px-5 pt-20"><div className="h-2 w-12 animate-pulse rounded-full bg-muted" /></div>;
  }

  return (
    <div className="pb-12">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-background/85 px-5 py-4 backdrop-blur-xl">
        <Link to="/" className="text-muted-foreground"><ArrowLeft className="h-5 w-5" /></Link>
        <div className="flex gap-2">
          {editing ? (
            <>
              <button onClick={() => setEditing(false)} className="rounded-full p-2 text-muted-foreground">
                <X className="h-5 w-5" />
              </button>
              <button onClick={() => save.mutate()} disabled={save.isPending} className="rounded-full bg-primary p-2 text-primary-foreground">
                <Check className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <button onClick={startEdit} className="rounded-full px-4 py-1.5 text-xs text-foreground">Sửa</button>
              <button
                onClick={() => {
                  if (confirm("Xóa bài này?")) remove.mutate();
                }}
                className="rounded-full p-2 text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </header>

      <SignedImage path={post.image_url} className="aspect-[4/5] w-full" />

      <div className="px-6 pt-6 fade-in">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(post.created_at))}
        </p>

        {editing ? (
          <>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={4}
              className="mt-4 w-full resize-none rounded-2xl border border-border bg-card px-5 py-4 text-[15px] leading-relaxed focus:border-ring focus:outline-none"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMood(mood === m.value ? null : m.value)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all ${
                    mood === m.value ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card"
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span className="text-xs">{m.label}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {post.mood && (
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="text-base">{moodEmoji(post.mood)}</span> {moodLabel(post.mood)}
              </p>
            )}
            {post.caption && (
              <p className="mt-5 font-serif text-2xl italic leading-relaxed text-foreground text-pretty">
                {post.caption}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
