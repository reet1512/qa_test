import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#0B1020] px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-28" />
        </div>
        <div className="grid min-h-[70vh] gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-64" />
          </div>
          <Skeleton className="h-[440px] w-full rounded-xl" />
        </div>
      </div>
    </main>
  );
}
