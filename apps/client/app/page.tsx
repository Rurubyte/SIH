import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Shield,
  Sparkles,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/shared/PageContainer";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-neutral-50">
      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">
        <PageContainer className="flex h-14 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50">
              <Sparkles className="h-4 w-4 text-primary-600" aria-hidden />
            </span>
            <span className="text-sm font-semibold text-neutral-900">RoomVaasi</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Landing">
            <a
              href="#features"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-neutral-600")}
            >
              Features
            </a>
            <a
              href="#how"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-neutral-600")}
            >
              How it works
            </a>
            <a
              href="#trust"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-neutral-600")}
            >
              Trust
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "outline", size: "md" }), "hidden sm:inline-flex")}
            >
              Open app
            </Link>
            <Link href="/onboarding" className={cn(buttonVariants({ size: "md" }))}>
              Get started
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Link>
          </div>
        </PageContainer>
      </header>

      <main>
        <section className="border-b border-neutral-100 bg-white py-20">
          <PageContainer className="max-w-3xl text-center">
            <p className="mb-3 text-sm font-medium text-primary-600">
              Student co-living, thoughtfully connected
            </p>
            <h1 className="text-balance text-5xl font-semibold tracking-tight text-neutral-900">
              Rooms near campus. Roommates who fit your life.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-500">
              Discover verified listings, match on lifestyle—not just budget—and keep expenses,
              maintenance, and safety in one calm workspace.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/onboarding" className={cn(buttonVariants({ size: "lg" }), "min-h-11 w-full sm:w-auto")}>
                Start onboarding
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/accommodations"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-11 w-full border-neutral-200 bg-white sm:w-auto",
                )}
              >
                Browse stays
              </Link>
            </div>
          </PageContainer>
        </section>

        <section className="border-b border-neutral-100 bg-neutral-50 py-6">
          <PageContainer className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2 text-sm text-neutral-500">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success-base" aria-hidden />
              Lifestyle-aware matching
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success-base" aria-hidden />
              Transparent listings
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success-base" aria-hidden />
              Built for Indian campuses
            </span>
          </PageContainer>
        </section>

        <section id="features" className="border-b border-neutral-100 bg-white py-20">
          <PageContainer>
            <h2 className="text-center text-3xl font-semibold text-neutral-900">
              Everything you need to live well together
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-base text-neutral-500">
              One product surface—discovery, compatibility, and household ops—without tab overload.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: Building2,
                  title: "Smart discovery",
                  desc: "Filters that respect your campus, commute, and budget band.",
                },
                {
                  icon: Users,
                  title: "Compatibility engine",
                  desc: "Weighted lifestyle signals with clear explanations—not black boxes.",
                },
                {
                  icon: Wallet,
                  title: "Shared living ops",
                  desc: "Expenses, maintenance, and community signals in one timeline.",
                },
              ].map((f) => (
                <Card
                  key={f.title}
                  className="border-neutral-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-neutral-100 bg-neutral-50">
                    <f.icon className="h-5 w-5 text-primary-600" aria-hidden />
                  </div>
                  <h3 className="mt-4 text-lg font-medium text-neutral-900">{f.title}</h3>
                  <p className="mt-2 text-base text-neutral-500">{f.desc}</p>
                </Card>
              ))}
            </div>
          </PageContainer>
        </section>

        <section id="how" className="border-b border-neutral-100 bg-neutral-50 py-20">
          <PageContainer>
            <h2 className="text-center text-3xl font-semibold text-neutral-900">How it works</h2>
            <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-3">
              {[
                { step: "1", title: "Profile & preferences", body: "Tell us how you actually live—not just rent range." },
                { step: "2", title: "Match & shortlist", body: "See compatibility scores with reasons you can trust." },
                { step: "3", title: "Move in & coordinate", body: "Bookings, chats, expenses, and tickets stay organized." },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm"
                >
                  <Badge variant="secondary" className="mb-3">
                    Step {s.step}
                  </Badge>
                  <h3 className="text-lg font-medium text-neutral-900">{s.title}</h3>
                  <p className="mt-2 text-sm text-neutral-500">{s.body}</p>
                </div>
              ))}
            </div>
          </PageContainer>
        </section>

        <section className="border-b border-neutral-100 bg-white py-20">
          <PageContainer>
            <h2 className="text-center text-3xl font-semibold text-neutral-900">
              Built for real student households
            </h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Shield, title: "Safety-first posture", desc: "Verification cues and community signals you can act on." },
                { icon: Wrench, title: "Maintenance clarity", desc: "Priorities, owners, and timelines stay visible." },
                { icon: Users, title: "Honest roommate fit", desc: "Fewer surprises after move-in day." },
                { icon: Sparkles, title: "AI where it helps", desc: "Explanations and reranking—not gimmicky gradients." },
              ].map((x) => (
                <div key={x.title} className="flex flex-col rounded-md border border-neutral-200 bg-neutral-50 p-5">
                  <x.icon className="h-5 w-5 text-neutral-600" aria-hidden />
                  <h3 className="mt-3 text-base font-medium text-neutral-900">{x.title}</h3>
                  <p className="mt-2 text-sm text-neutral-500">{x.desc}</p>
                </div>
              ))}
            </div>
          </PageContainer>
        </section>

        <section id="trust" className="border-b border-neutral-100 bg-neutral-50 py-20">
          <PageContainer>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { k: "4.8 / 5", v: "Avg. satisfaction (beta cohort)" },
                { k: "₹2.3M+", v: "Expenses tracked in-app" },
                { k: "8 min", v: "Avg. faster ticket triage vs. chat threads" },
              ].map((m) => (
                <Card key={m.v} className="border-neutral-200 p-6 shadow-sm">
                  <p className="text-sm text-neutral-500">{m.v}</p>
                  <p className="mt-2 text-3xl font-semibold tabular-nums text-neutral-900">{m.k}</p>
                </Card>
              ))}
            </div>
          </PageContainer>
        </section>

        <section className="bg-white py-20">
          <PageContainer className="max-w-3xl text-center">
            <h2 className="text-3xl font-semibold text-neutral-900">
              Ready to find your next room—and people?
            </h2>
            <p className="mt-3 text-base text-neutral-500">
              Start onboarding in minutes. Your dashboard updates as your preferences sharpen.
            </p>
            <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }), "mt-8 inline-flex min-h-11")}>
              Open dashboard
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Link>
          </PageContainer>
        </section>
      </main>

      <footer className="border-t border-neutral-200 bg-white py-12">
        <PageContainer className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary-600" aria-hidden />
            <span className="text-sm font-semibold text-neutral-900">RoomVaasi</span>
          </div>
          <p className="text-sm text-neutral-500">
            © {new Date().getFullYear()} RoomVaasi. Built for students in India.
          </p>
        </PageContainer>
      </footer>
    </div>
  );
}
