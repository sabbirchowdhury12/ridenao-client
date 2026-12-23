import CarDetails from "@/components/CarDetails";
import { Suspense, use } from "react";

function CarDetailsContent({ params }: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <CarDetails carId={id} />;
}

export default function CarDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-6xl flex-1 animate-pulse px-4 py-8"><div className="h-80 rounded-3xl bg-slate-200" /></main>}>
      <CarDetailsContent params={params} />
    </Suspense>
  );
}
