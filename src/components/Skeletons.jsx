/** Reusable animated skeleton card that matches the ProductCard dimensions */
export function SkeletonCard() {
  return (
    <div className="animate-pulse">
      {/* Image placeholder */}
      <div className="aspect-[3/4] bg-gray-100 rounded-sm mb-4" />
      {/* Name */}
      <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
      {/* Price */}
      <div className="h-3 bg-gray-100 rounded w-1/3" />
    </div>
  );
}

/** Full product-grid skeleton: 12 cards in 4 columns */
export function SkeletonGrid({ count = 12 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

/** Two-column product-detail skeleton */
export function SkeletonProductDetail() {
  return (
    <div className="animate-pulse max-w-[1440px] mx-auto px-6 pt-32">
      {/* Breadcrumb */}
      <div className="h-2.5 bg-gray-100 rounded w-40 mb-10" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
        {/* Left — image */}
        <div className="flex gap-4">
          {/* Thumbnails */}
          <div className="hidden sm:flex flex-col gap-3 w-[72px]">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-square bg-gray-100 rounded-sm" />
            ))}
          </div>
          <div className="flex-1 aspect-[3/4] bg-gray-100 rounded-sm" />
        </div>

        {/* Right — info */}
        <div className="pt-4 space-y-5">
          <div className="h-2.5 bg-gray-100 rounded w-20" />
          <div className="h-8 bg-gray-100 rounded w-3/4" />
          <div className="h-6 bg-gray-100 rounded w-24" />
          <div className="w-12 h-px bg-gray-200 my-4" />
          <div className="space-y-2">
            <div className="h-2.5 bg-gray-100 rounded w-full" />
            <div className="h-2.5 bg-gray-100 rounded w-5/6" />
            <div className="h-2.5 bg-gray-100 rounded w-4/6" />
          </div>
          <div className="flex gap-2 pt-2">
            {[1, 2, 3].map(i => <div key={i} className="w-8 h-8 rounded-full bg-gray-100" />)}
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(i => <div key={i} className="w-14 h-9 bg-gray-100 rounded-sm" />)}
          </div>
          <div className="h-12 bg-gray-100 rounded-sm mt-4" />
        </div>
      </div>
    </div>
  );
}

/** Order-row skeleton for the account page */
export function SkeletonOrderRow() {
  return (
    <div className="animate-pulse border border-gray-100 mb-3 px-6 py-5 flex items-center gap-4">
      <div className="flex-1 space-y-2">
        <div className="h-2.5 bg-gray-100 rounded w-28" />
        <div className="h-2 bg-gray-100 rounded w-20" />
      </div>
      <div className="h-2.5 bg-gray-100 rounded w-12" />
      <div className="h-5 bg-gray-100 rounded-full w-20" />
      <div className="w-4 h-4 bg-gray-100 rounded" />
    </div>
  );
}
