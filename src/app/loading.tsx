export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="h-52 w-full animate-pulse rounded-3xl bg-[#F1E7D9] sm:h-64" />
      <div className="mt-8 h-8 w-56 animate-pulse rounded-xl bg-[#F1E7D9]" />
      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="overflow-hidden rounded-2xl border border-[#EAE0D2] bg-white">
            <div className="aspect-square w-full animate-pulse bg-[#F4ECE0]" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded bg-[#F1E7D9]" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-[#F1E7D9]" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-[#F1E7D9]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
