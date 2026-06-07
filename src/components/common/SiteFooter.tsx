import Link from "next/link";
import { files } from "@/assets/files";

export function SiteFooter() {
  return (
    <footer className="bg-brand-primary text-white/80 mt-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={files.logo.url}
                alt="Businistry Group"
                className="h-11 w-auto object-contain brightness-0 invert"
              />
              <div className="border-l border-white/15 pl-3">
                <div className="font-display text-sm font-semibold text-white">
                  Businistry Blueprint
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-white/60">
                  Church Revenue Plans
                </div>
              </div>
            </div>
            <p className="text-sm leading-relaxed max-w-md">
              Helping churches and faith-based nonprofits turn what they already
              have into sustainable, mission-aligned revenue.
            </p>
          </div>

          <div>
            <h4 className="font-display text-white font-semibold mb-3">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/#how-it-works" className="hover:text-white">How it works</Link></li>
              <li><Link href="/#pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link href="/register" className="hover:text-white">Get started</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-white font-semibold mb-3">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy</Link></li>
              <li><Link href="/terms-of-service" className="hover:text-white">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row gap-3 sm:items-center justify-between text-xs text-white/60">
          <p>© {new Date().getFullYear()} Businistry Group. All rights reserved.</p>
          <p>Built for ministry. Engineered for impact.</p>
        </div>
      </div>
    </footer>
  );
}
