"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { files } from "@/assets/files";
import { Loader2 } from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn.email({ email, password });
      if (result.error) {
        console.error("Login error:", result.error);
        setError(result.error.message || "We couldn't sign you in. Please check your credentials.");
        setLoading(false);
        return;
      }
      setTimeout(() => {
        window.location.href = redirect;
      }, 400);
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "We couldn't sign you in. Please check your credentials.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex relative bg-brand-gradient text-white p-12 flex-col justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src={files.app_icon.url} alt="" className="w-10 h-10 rounded-lg object-cover" />
          <div>
            <div className="font-display text-xl font-semibold">Businistry Blueprint</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/60">by Businistry Group · Church Revenue Plans</div>
          </div>
        </Link>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-brand-accent">Welcome back</p>
          <h1 className="font-display text-4xl font-semibold mt-3 leading-tight">
            Pick up where your<br />ministry's revenue<br />plan left off.
          </h1>
          <p className="text-white/70 mt-4 max-w-md">
            Sign in to review your asset audit, regenerate ideas, and export your plan
            for the board.
          </p>
        </div>
        <div className="text-xs text-white/50">
          © {new Date().getFullYear()} Businistry Group
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden flex items-center gap-2 mb-8">
            <img src={files.app_icon.url} alt="" className="w-9 h-9 rounded-lg" />
            <span className="font-display font-semibold text-brand-primary">Businistry Blueprint</span>
          </Link>

          <h2 className="font-display text-3xl font-semibold text-brand-primary">Sign in</h2>
          <p className="text-slate-600 mt-2">Welcome back. Let's get to work.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="pastor@gracecommunity.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="h-11"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-brand-primary text-white hover:bg-[#0f1822] font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>

            <p className="text-sm text-center text-slate-600">
              Don't have an account?{" "}
              <Link href="/register" className="font-semibold text-brand-accent hover:underline">
                Create one
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-brand-accent" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
