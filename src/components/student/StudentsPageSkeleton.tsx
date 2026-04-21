export default function StudentsPageSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="h-8 w-40 rounded bg-[#e9edf5]" />
          <div className="mt-2 h-4 w-56 rounded bg-[#eef2f7]" />
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-28 rounded-[10px] bg-[#eef2f7]" />
          <div className="h-10 w-32 rounded-[10px] bg-[#dbe7ff]" />
        </div>
      </div>

      <div className="rounded-[14px] border border-[#e6e8ee] bg-white p-4">
        <div className="grid gap-3 xl:grid-cols-[1.8fr_0.7fr_0.7fr_0.7fr_auto]">
          <div className="h-11 rounded-[10px] bg-[#f3f6fb]" />
          <div className="h-11 rounded-[10px] bg-[#f3f6fb]" />
          <div className="h-11 rounded-[10px] bg-[#f3f6fb]" />
          <div className="h-11 rounded-[10px] bg-[#f3f6fb]" />
          <div className="h-11 rounded-[10px] bg-[#f3f6fb]" />
        </div>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-[#e6e8ee] bg-white">
        <div className="grid grid-cols-7 gap-4 border-b border-[#eef0f4] px-4 py-4">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} className="h-4 rounded bg-[#eef2f7]" />
          ))}
        </div>

        <div className="divide-y divide-[#eef0f4]">
          {Array.from({ length: 10 }).map((_, rowIndex) => (
            <div key={rowIndex} className="grid grid-cols-7 gap-4 px-4 py-5">
              {Array.from({ length: 7 }).map((_, columnIndex) => (
                <div key={columnIndex} className="h-4 rounded bg-[#f3f6fb]" />
              ))}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[#eef0f4] px-4 py-4">
          <div className="h-4 w-36 rounded bg-[#eef2f7]" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-20 rounded-[10px] bg-[#f3f6fb]" />
            <div className="h-9 w-10 rounded-[10px] bg-[#dbe7ff]" />
            <div className="h-9 w-10 rounded-[10px] bg-[#f3f6fb]" />
            <div className="h-9 w-20 rounded-[10px] bg-[#f3f6fb]" />
          </div>
        </div>
      </div>
    </div>
  )
}