import { CELL_COUNT, GRID_SIZE, portPoint, traceRoute, type Fence, type PathPuzzle } from "@/lib/games/path/path-engine";
import styles from "@/components/games/path/path-game.module.css";

const COLORS = ["#f4b849", "#537bb7", "#de7979"];
const NAMES = ["노란색", "파란색", "분홍색"];

function Endpoint({ pairIndex, vehicle }: { pairIndex: number; vehicle: boolean }) {
  const color = COLORS[pairIndex];
  return (
    <g>
      <circle r="20" fill={color} opacity="0.2" />
      {vehicle ? (
        pairIndex === 1 ? (
          <g>
            <rect x="-20" y="-8" width="40" height="19" rx="3" fill={color} />
            <path d="M-17 -5H16V2H-17Z" fill="#c4ddf5" />
            <path d="M-9 -5V2M0 -5V2M9 -5V2" stroke={color} strokeWidth="2" />
            <path d="M-20 6H20" stroke="#355a94" strokeWidth="2" />
            <circle cx="-12" cy="11" r="4" fill="#424c5b" /><circle cx="12" cy="11" r="4" fill="#424c5b" />
          </g>
        ) : (
          <g>
            <path d="M-17 0L-10 -10H7L14 0Z" fill={color} />
            <path d="M-8 -8H-2V-1H-12ZM1 -8H6L10 -1H1Z" fill="#dcebf3" />
            <rect x="-21" y="-1" width="42" height="12" rx="4" fill={color} />
            <circle cx="-12" cy="10" r="4" fill="#424c5b" /><circle cx="12" cy="10" r="4" fill="#424c5b" />
            <rect x="-3" y="-13" width="7" height="3" rx="1" fill={color} />
            <path d="M-19 3H-15M16 3H20" stroke="#fff6d5" strokeWidth="3" />
          </g>
        )
      ) : (
        (pairIndex === 1 ? [-10, 10, 0] : [0]).map((offset, index) => (
          <g key={offset} transform={`translate(${offset} ${pairIndex === 1 && index < 2 ? -4 : 0}) scale(${pairIndex === 1 ? 0.7 : 1})`}>
            <path d="M-14 18V10Q-14 0 0 0Q14 0 14 10V18Z" fill={color} />
            <rect x="-3" y="-4" width="6" height="8" rx="2" fill="#e7ac89" />
            <ellipse cy="-10" rx="6" ry="8" fill="#f1c5a5" />
            <path d="M-6 -9Q-10 -21 1 -20Q10 -20 6 -9L3 -15L-5 -13Z" fill="#795b52" />
          </g>
        ))
      )}
    </g>
  );
}

export function PathBoard({ puzzle, fences, disabled, showRoutes, onFence }: {
  puzzle: PathPuzzle;
  fences: Record<number, Fence>;
  disabled: boolean;
  showRoutes: boolean;
  onFence: (cell: number, fence: Fence) => void;
}) {
  return (
    <svg className={styles.board} viewBox="-64 -64 448 448" aria-label="길 만들기 5행 5열 울타리 보드">
      <rect width="320" height="320" fill="white" stroke="#cdd0d8" />
      {Array.from({ length: GRID_SIZE - 1 }, (_, i) => (
        <g key={i} stroke="#cdd0d8">
          <path d={`M${(i + 1) * 64} 0V320`} /><path d={`M0 ${(i + 1) * 64}H320`} />
        </g>
      ))}
      {Array.from({ length: CELL_COUNT }, (_, cell) => (
        <g key={cell} transform={`translate(${cell % GRID_SIZE * 64} ${Math.floor(cell / GRID_SIZE) * 64})`}>
          {(["slash", "backslash"] as const).map((fence) => (
            <g
              key={fence}
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-disabled={disabled}
              aria-pressed={fences[cell] === fence}
              aria-label={`${Math.floor(cell / GRID_SIZE) + 1}행 ${cell % GRID_SIZE + 1}열 ${fence === "slash" ? "오른쪽 위 대각선" : "오른쪽 아래 대각선"} 울타리`}
              className={styles.fence}
              onClick={() => { if (!disabled) onFence(cell, fence); }}
              onKeyDown={(event) => {
                if (!disabled && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  if (!event.repeat) onFence(cell, fence);
                }
              }}
            >
              <path d={fence === "slash" ? "M12 52L52 12" : "M12 12L52 52"} stroke="transparent" strokeWidth="20" pointerEvents="stroke" />
              <path
                d={fence === "slash" ? "M12 52L52 12" : "M12 12L52 52"}
                stroke={fences[cell] === fence ? "#5976cd" : "#e5e6e9"}
                strokeWidth="7" pointerEvents="none"
              />
            </g>
          ))}
        </g>
      ))}
      {showRoutes && puzzle.pairs.map(({ vehicle }, index) => (
        <polyline
          key={index}
          points={traceRoute(vehicle, fences).points.map(([x, y]) => `${x * 64},${y * 64}`).join(" ")}
          fill="none" stroke={COLORS[index]} strokeWidth="4" strokeDasharray="7 5"
          strokeLinejoin="round" opacity="0.85" pointerEvents="none"
        />
      ))}
      {puzzle.pairs.flatMap((pair, index) => (["vehicle", "passenger"] as const).map((kind) => {
        const [x, y] = portPoint(pair[kind]);
        return (
          <g key={`${index}-${kind}`} transform={`translate(${x * 64} ${y * 64})`} role="img" aria-label={`${NAMES[index]} ${kind === "vehicle" ? "교통수단" : "손님"}`}>
            <title>{NAMES[index]} {kind === "vehicle" ? "교통수단" : "손님"}</title>
            <Endpoint pairIndex={index} vehicle={kind === "vehicle"} />
          </g>
        );
      }))}
    </svg>
  );
}
