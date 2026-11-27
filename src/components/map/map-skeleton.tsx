export function MapSkeleton() {
  return (
    <div className="skeleton-grid relative flex h-[560px] w-full items-center justify-center bg-[#EEF2F6]">
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(#E2E8F0 1px, transparent 1px), linear-gradient(90deg, #E2E8F0 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      <div className="relative rounded-xl bg-white px-4 py-2.5 text-[13px] font-medium text-slate-500 shadow-sm">
        Loading map…
      </div>
    </div>
  );
}
