import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { MOODS } from "@/lib/moods";
import { createPost, uploadImage } from "@/lib/posts";
import { toast } from "sonner";

export const Route = createFileRoute("/create")({
  head: () => ({ meta: [{ title: "Ghi lại — Quiet" }] }),
  component: CreatePage,
});

function CreatePage() {
  return (
    <AppShell chrome={false}>
      <CreateForm />
    </AppShell>
  );
}

function CreateForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function submit() {
    if (!user || !file || busy) return;
    setBusy(true);
    try {
      const path = await uploadImage(file, user.id);
      await createPost({
        imagePath: path,
        caption: caption.trim() || null,
        mood,
        userId: user.id,
      });
      qc.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Đã ghi lại.");
      navigate({ to: "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không thể đăng");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-5 pt-8">
      <header className="mb-8 flex items-center justify-between">
        <Link to="/" className="text-muted-foreground"><ArrowLeft className="h-5 w-5" /></Link>
        <button
          disabled={!file || busy}
          onClick={submit}
          className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-30"
        >
          {busy ? "..." : "Đăng"}
        </button>
      </header>

      <h2 className="mb-6 font-serif text-3xl italic">Hôm nay…</h2>

      <input ref={fileInput} type="file" accept="image/*" onChange={onPick} hidden />

      {preview ? (
        <button
          onClick={() => fileInput.current?.click()}
          className="block w-full overflow-hidden rounded-3xl bg-card scale-in"
        >
          <img src={preview} className="aspect-[4/5] w-full object-cover" alt="" />
        </button>
      ) : (
        <button
          onClick={() => fileInput.current?.click()}
          className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 text-muted-foreground transition-colors hover:text-foreground"
        >
          <ImagePlus className="h-8 w-8" strokeWidth={1.5} />
          <span className="mt-3 text-sm">Chọn một bức ảnh</span>
        </button>
      )}

      <textarea
        placeholder="Viết vài dòng cho mình…"
        value={caption}
        maxLength={1000}
        onChange={(e) => setCaption(e.target.value)}
        rows={3}
        className="mt-6 w-full resize-none rounded-2xl border border-border bg-card px-5 py-4 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
      />

      <div className="mt-6">
        <p className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">Cảm xúc</p>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => {
            const active = mood === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => setMood(active ? null : m.value)}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all ${
                  active
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-card text-foreground"
                }`}
              >
                <span className="text-base leading-none">{m.emoji}</span>
                <span className="text-xs">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
