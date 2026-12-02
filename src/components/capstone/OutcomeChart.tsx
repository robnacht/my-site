/**
 * Both options' simulated quarters, as two histograms on one horizontal scale.
 * Dollars run along the horizontal axis. Quarters run up the vertical axis.
 * The dashed line is the reader's limit (a result below it falls short).
 */

const BIN_COUNT = 40;
const VB_W = 698;
const VB_H = 466;
const PAD_L = 70;
const PAD_R = 40;
const PAD_T = 18;
const NAME_H = 22;
const GAP = 36;
const PAD_B = 56;
const PLOT_W = VB_W - PAD_L - PAD_R;
const PLOT_H = (VB_H - PAD_T - NAME_H - GAP - NAME_H - PAD_B) / 2;

function extent(series: number[][], atLeast: number): [number, number] {
  let lo = atLeast;
  let hi = atLeast;
  for (const values of series) {
    for (const v of values) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const pad = (hi - lo) * 0.04;
  return [lo - pad, hi + pad];
}

function binCounts(values: number[], lo: number, hi: number): number[] {
  const counts = Array.from({ length: BIN_COUNT }, () => 0);
  const span = hi - lo || 1;
  for (const v of values) {
    let i = Math.floor(((v - lo) / span) * BIN_COUNT);
    if (i < 0) i = 0;
    if (i >= BIN_COUNT) i = BIN_COUNT - 1;
    counts[i] += 1;
  }
  return counts;
}

function formatTick(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

/** Round a bin count up to a readable top label, and scale the bars to it. */
function axisTop(count: number): number {
  if (count <= 1) return 1;
  const pow = 10 ** Math.floor(Math.log10(count));
  const scaled = count / pow;
  const step = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;
  return step * pow;
}

export function OutcomeChart({
  candidates,
  results,
  atLeast,
  unit,
}: {
  candidates: { id: string; label: string }[];
  results: Record<string, number[]>;
  atLeast: number;
  unit: string;
}) {
  const series = candidates.map((c) => results[c.id] ?? []);
  const [lo, hi] = extent(series, atLeast);
  const span = hi - lo || 1;
  const xOf = (dollars: number) => PAD_L + ((dollars - lo) / span) * PLOT_W;
  const counts = series.map((values) => binCounts(values, lo, hi));
  const yTop = axisTop(Math.max(1, ...counts.flat()));
  const firstPlotY = PAD_T + NAME_H;
  const secondPlotY = firstPlotY + PLOT_H + GAP + NAME_H;
  const plots = [firstPlotY, secondPlotY];
  const axisY = secondPlotY + PLOT_H;
  const dollarTicks = [0, 1, 2, 3, 4].map((i) => lo + (span * i) / 4);
  const limitX = xOf(atLeast);
  const limitLabel = `${formatTick(atLeast)} ${unit}`;
  const limitLabelY = firstPlotY + PLOT_H + GAP / 2 + 4;
  const fills = ["var(--accent)", "var(--ink)"];
  const fillsOpacity = [0.85, 0.4];
  const slot = PLOT_W / BIN_COUNT;

  return (
    <figure data-capstone="outcome-chart" className="overflow-x-auto rounded-lg border border-line bg-surface p-4">
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Outcome chart. Vertical line at ${limitLabel}.`}
      >
        <title>{`Outcome chart. Vertical line at ${limitLabel}.`}</title>
        <text
          x={16}
          y={(firstPlotY + axisY) / 2}
          fill="var(--muted)"
          fontSize="12"
          textAnchor="middle"
          transform={`rotate(-90 16 ${(firstPlotY + axisY) / 2})`}
        >
          quarters
        </text>

        {plots.map((plotY, s) => (
          <g key={candidates[s]?.id ?? s}>
            <text x={PAD_L} y={plotY - 8} fill="var(--ink)" fontSize="14" fontWeight="600">
              {candidates[s]?.label}
            </text>
            <line
              x1={PAD_L}
              y1={plotY + PLOT_H}
              x2={PAD_L + PLOT_W}
              y2={plotY + PLOT_H}
              stroke="var(--line)"
            />
            <text x={PAD_L - 8} y={plotY + 10} fill="var(--muted)" fontSize="11" textAnchor="end">
              {yTop.toLocaleString("en-US")}
            </text>
            <text x={PAD_L - 8} y={plotY + PLOT_H} fill="var(--muted)" fontSize="11" textAnchor="end">
              0
            </text>
            {counts[s]?.map((count, i) => {
              const h = (count / yTop) * (PLOT_H - 2);
              return (
                <rect
                  key={i}
                  x={PAD_L + i * slot + 0.5}
                  y={plotY + PLOT_H - h}
                  width={Math.max(0.5, slot - 1)}
                  height={h}
                  fill={fills[s] ?? "var(--accent)"}
                  fillOpacity={fillsOpacity[s] ?? 0.8}
                />
              );
            })}
          </g>
        ))}

        {dollarTicks.map((tick, i) => (
          <g key={tick}>
            <line x1={xOf(tick)} y1={axisY} x2={xOf(tick)} y2={axisY + 5} stroke="var(--muted)" />
            <text
              x={xOf(tick)}
              y={axisY + 18}
              fill="var(--muted)"
              fontSize="11"
              textAnchor={i === 0 ? "start" : i === dollarTicks.length - 1 ? "end" : "middle"}
            >
              {formatTick(tick)}
            </text>
          </g>
        ))}

        <line
          x1={limitX}
          y1={firstPlotY}
          x2={limitX}
          y2={axisY}
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <rect x={limitX - 74} y={limitLabelY - 12} width={148} height={16} fill="var(--surface)" />
        <text x={limitX} y={limitLabelY} fill="var(--ink)" fontSize="12" fontWeight="600" textAnchor="middle">
          {limitLabel}
        </text>
        <text x={PAD_L + PLOT_W / 2} y={VB_H - 8} fill="var(--muted)" fontSize="12" textAnchor="middle">
          {unit}
        </text>
      </svg>
    </figure>
  );
}
