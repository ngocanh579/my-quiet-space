import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Quiet" },
      { name: "description", content: "Một nơi yên tĩnh chỉ thuộc về bạn." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/" });
  }, [loading, user, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        toast.success("Chào mừng bạn về nhà.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: "/" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Có lỗi xảy ra";
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center px-7">
      <div className="fade-in">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Quiet</p>
        <h1 className="mt-3 font-serif text-5xl italic leading-[1.05] text-foreground text-balance">
          Một nơi yên tĩnh<br />chỉ thuộc về bạn.
        </h1>
        <p className="mt-4 max-w-[300px] text-sm leading-relaxed text-muted-foreground">
          Không người theo dõi. Không bình luận. Chỉ có bạn và những ngày của mình.
        </p>
      </div>

      <form onSubmit={submit} className="mt-12 space-y-3 slide-up">
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="email của bạn"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-[15px] text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
        />
        <input
          type="password"
          required
          minLength={6}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          placeholder="mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-[15px] text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-2xl bg-primary px-5 py-4 text-[15px] font-medium text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-50"
        >
          {busy ? "..." : mode === "signin" ? "Bước vào" : "Tạo nơi của riêng bạn"}
        </button>
      </form>

      <button
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        className="mt-6 text-center text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {mode === "signin" ? "Chưa có tài khoản? Tạo mới" : "Đã có tài khoản? Đăng nhập"}
      </button>
    </div>
  );
}
