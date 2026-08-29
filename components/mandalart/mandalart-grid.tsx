const CELLS = Array.from({ length: 9 }, (_, index) => index);

type MandalartGridProps = {
  gridIndex: number;
  onValueChange: (gridIndex: number, cellIndex: number, value: string) => void;
  values: string[];
};

export function MandalartGrid({
  gridIndex,
  onValueChange,
  values,
}: MandalartGridProps) {

  return (
    <div
      aria-label="만다라트 3행 3열 격자"
      className="grid aspect-square w-[min(32.8vw,272px)] grid-cols-3 grid-rows-3 gap-1 rounded-2xl bg-white/15 p-1 shadow-[0_24px_70px_rgba(0,0,0,0.34)] sm:gap-1.5 sm:p-1.5"
      role="group"
    >
      {CELLS.map((index) => {
        const isCenter = index === 4;

        return (
          <label
            className={`flex min-h-0 items-center justify-center rounded-xl border text-center text-sm font-medium tracking-[-0.02em] sm:text-base ${
              isCenter
                ? "border-[#4fa3ff]/70 bg-[#0071e3] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                : "border-white/10 bg-[#111827]/80 text-white/45"
            }`}
            key={index}
          >
            <span className="sr-only">
              {isCenter && gridIndex === 4 ? "핵심 목표" : `${index + 1}번째 목표`}
            </span>
            <input
              className="h-full min-w-0 w-full rounded-xl bg-transparent px-2 text-center outline-none placeholder:text-current/60 focus-visible:ring-2 focus-visible:ring-white/80"
              onChange={(event) => {
                onValueChange(gridIndex, index, event.target.value);
              }}
              placeholder={isCenter && gridIndex === 4 ? "핵심 목표" : "목표 입력"}
              type="text"
              value={values[index]}
            />
          </label>
        );
      })}
    </div>
  );
}
