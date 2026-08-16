import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950 pt-16 sm:pt-20 pb-10 sm:pb-16">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-6 lg:grid-cols-[24rem_1fr] lg:items-start">
        {/* Coluna Esquerda: IdentityCard + boxes */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-8">
          {/* Identity Card Skeleton */}
          <Skeleton className="h-64 w-full" />
          
          {/* Left Column Boxes Skeletons */}
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>

        {/* Coluna Direita: Main content boxes */}
        <div className="flex flex-col gap-4">
          <Skeleton className="h-60 w-full" />
          <Skeleton className="h-60 w-full" />
          <Skeleton className="h-60 w-full" />
        </div>
      </div>
    </main>
  );
}
