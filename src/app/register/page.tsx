"use client";

import { useState } from "react";
import { signUp } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { files } from "@/assets/files";
import { Loader2, Check } from "lucide-react";

const benefits = [
  "Free first revenue plan, no card required",
  "Board-ready PDF in one click",
  "Mission-aligned recommendations only",
];

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const result = await signUp.email({
        email: formData.email,
        password: formData.password,
        name: formData.name,
      });

      if (result.error) {
        console.error("Register error:", result.error);
        setError(result.error.message || "Could not register. The email might already be in use.");
        setLoading(false);
        return;
      }
      window.location.href = "/dashboard";
    } catch (err: any) {
      console.error("Register error:", err);
      setError(err.message || "Could not register. The email might already be in use.");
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
          <p className="text-xs uppercase tracking-[0.22em] text-brand-accent">Create your account</p>
          <h1 className="font-display text-4xl font-semibold mt-3 leading-tight">
            Build your church's first<br />real revenue stream<br />in under 10 minutes.
          </h1>
          <ul className="mt-6 space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-3 text-white/85">
                <span className="w-5 h-5 rounded-full bg-brand-accent/20 text-brand-accent flex items-center justify-center">
                  <Check className="w-3 h-3" />
                </span>
                <span className="text-sm">{b}</span>
              </li>
            ))}
          </ul>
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

          <h2 className="font-display text-3xl font-semibold text-brand-primary">Create account</h2>
          <p className="text-slate-600 mt-2">Free to start. Upgrade only when you're ready.</p>

          <form onSubmit={handleRegister} className="mt-8 space-y-5">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Pastor Sarah Miller"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@yourchurch.org"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                autoComplete="new-password"
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Repeat your password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                minLength={6}
                autoComplete="new-password"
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
                  Creating your account...
                </>
              ) : (
                "Create account"
              )}
            </Button>

            <p className="text-sm text-center text-slate-600">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-brand-accent hover:underline">
                Sign in
              </Link>
            </p>
            <p className="text-[11px] text-center text-slate-500 leading-relaxed">
              By creating an account you agree to our{" "}
              <Link href="/terms-of-service" className="underline">Terms</Link> and{" "}
              <Link href="/privacy-policy" className="underline">Privacy Policy</Link>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
