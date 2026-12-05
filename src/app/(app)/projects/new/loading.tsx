const SHELL = "mx-auto w-full max-w-[1240px] px-6 max-sm:px-4";
const bar = "animate-pulse rounded-md bg-line";

/** Instant skeleton for the new-project wizard, shown while the route streams in. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="rounded-[16px] bg-white">
        <div className={`${SHELL} flex min-h-14 items-center gap-3 py-2.5`}>
          <span className={`${bar} h-4 w-40`} />
          <span className="flex-1" />
          <span className={`${bar} h-9 w-20 rounded-lg`} />
        </div>
        <div className={`${SHELL} grid grid-cols-4 gap-3 pt-1 pb-4`}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <span className={`${bar} h-1 w-full rounded-full`} />
              <span className={`${bar} h-4 w-24`} />
            </div>
          ))}
        </div>
      </div>
      <div className={`${SHELL} grid items-start gap-6 pt-6 lg:grid-cols-[minmax(0,1fr)_320px]`}>
        <div className="card flex flex-col gap-4 p-6">
          <span className={`${bar} h-6 w-48`} />
          <span className={`${bar} h-4 w-72`} />
          <div className="grid grid-cols-2 gap-4 pt-2 max-sm:grid-cols-1">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`${bar} h-10 rounded-lg`} />
            ))}
          </div>
        </div>
        <div className="card flex flex-col gap-3 p-[18px]">
          <span className={`${bar} h-5 w-24`} />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`${bar} h-4 w-full`} />
          ))}
        </div>
      </div>
    </div>
  );
}
