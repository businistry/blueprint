"use client";

import Link from "next/link";
import { useSession, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { files } from "@/assets/files";
import { LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface SiteHeaderProps {
  variant?: "light" | "dark";
}

export function SiteHeader({ variant = "light" }: SiteHeaderProps) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const isDark = variant === "dark";
  const textColor = isDark ? "text-white" : "text-brand-primary";
  const subTextColor = isDark ? "text-white/70" : "text-slate-600";
  const navLinkColor = isDark
    ? "text-white/80 hover:text-white"
    : "text-slate-700 hover:text-brand-primary";
  const borderColor = isDark ? "border-white/10" : "border-slate-200";

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur-md border-b ${borderColor} ${
        isDark ? "bg-[#1a2332]/85" : "bg-white/80"
      }`}
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3">
            <img
              src={files.logo.url}
              alt="Businistry Group"
              className="h-9 md:h-10 w-auto object-contain"
            />
            <div className={`hidden sm:block leading-snug border-l ${borderColor} pl-3`}>
              <div className={`font-display text-sm font-semibold ${textColor}`}>
                Businistry Blueprint
              </div>
              <div className={`text-[10px] uppercase tracking-[0.18em] ${subTextColor}`}>
                Church Revenue Plans
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <Link href="/#how-it-works" className={`${navLinkColor} transition`}>
              How it works
            </Link>
            <Link href="/#pricing" className={`${navLinkColor} transition`}>
              Pricing
            </Link>
            <Link href="/#faq" className={`${navLinkColor} transition`}>
              FAQ
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isPending ? (
              <div className="h-9 w-24 rounded-md bg-slate-200/40 animate-pulse" />
            ) : session?.user ? (
              <>
                <Link href="/dashboard">
                  <Button
                    variant="ghost"
                    className={`${isDark ? "text-white hover:bg-white/10" : ""}`}
                  >
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Button onClick={handleSignOut} className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f]">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    className={`${isDark ? "text-white hover:bg-white/10" : ""}`}
                  >
                    Log in
                  </Button>
                </Link>
                <Link href="/register">
                  <Button className="bg-brand-secondary text-brand-primary hover:bg-[#f5c93f] font-semibold">
                    Get started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            className={`md:hidden p-2 ${textColor}`}
            onClick={() => setOpen((s) => !s)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {open && (
          <div className={`md:hidden pb-4 space-y-3 ${borderColor} border-t pt-4`}>
            <Link href="/#how-it-works" className={`block text-sm ${navLinkColor}`} onClick={() => setOpen(false)}>
              How it works
            </Link>
            <Link href="/#pricing" className={`block text-sm ${navLinkColor}`} onClick={() => setOpen(false)}>
              Pricing
            </Link>
            <Link href="/#faq" className={`block text-sm ${navLinkColor}`} onClick={() => setOpen(false)}>
              FAQ
            </Link>
            <div className="flex gap-2 pt-2">
              {session?.user ? (
                <>
                  <Link href="/dashboard" className="flex-1">
                    <Button variant="outline" className="w-full">Dashboard</Button>
                  </Link>
                  <Button onClick={handleSignOut} className="flex-1 bg-brand-secondary text-brand-primary">
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login" className="flex-1">
                    <Button variant="outline" className="w-full">Log in</Button>
                  </Link>
                  <Link href="/register" className="flex-1">
                    <Button className="w-full bg-brand-secondary text-brand-primary">Get started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
