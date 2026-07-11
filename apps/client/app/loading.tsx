import { PageSkeleton } from "@/components/app/PageSkeleton";

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-neutral-50 p-6 text-neutral-900">
      <PageSkeleton />
    </div>
  );
}

