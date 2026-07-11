"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  Menu,
  Users,
  Wallet,
  Wrench,
  Shield,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { PageContainer } from "@/components/shared/PageContainer";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/accommodations", label: "Accommodations", icon: Building2 },
  { href: "/matching", label: "Matching", icon: Users },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/maintenance", label: "Maintenance", icon: Wrench },
  { href: "/community", label: "Community & Safety", icon: Shield },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
        Product
      </p>
      {nav.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded px-3 text-sm font-medium transition-colors duration-150",
              active
                ? "bg-primary-50 text-primary-700"
                : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50",
        className,
      )}
    >
      <Sparkles className="h-4 w-4 text-primary-600" aria-hidden />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="flex min-h-[calc(100vh)] flex-1 bg-neutral-50">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-neutral-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-4">
          <BrandMark />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-semibold text-neutral-900">
              RoomVaasi
            </div>
            <div className="truncate text-xs text-neutral-500">Co-living</div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NavLinks />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <BrandMark />
            <span className="truncate text-sm font-semibold text-neutral-900">
              RoomVaasi
            </span>
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              type="button"
              className={cn(
                "inline-flex h-11 min-h-11 w-11 min-w-11 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 transition-colors duration-150 hover:bg-neutral-50",
              )}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-neutral-200 bg-white p-4">
              <div className="flex items-center gap-3 pb-3">
                <BrandMark />
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-neutral-900">RoomVaasi</div>
                  <div className="text-xs text-neutral-500">Co-living</div>
                </div>
              </div>
              <Separator className="mb-3 bg-neutral-100" />
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1">
          <PageContainer className="py-8">{children}</PageContainer>
        </main>
      </div>
    </div>
  );
}
