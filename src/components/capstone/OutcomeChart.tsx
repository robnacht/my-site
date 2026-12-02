/**
 * Both options' simulated quarters, overlaid on one horizontal scale.
 * Dollars run along the horizontal axis. Quarters run up the vertical axis.
 * The dashed line is the reader's limit (a result below it falls short).
 */

const BIN_COUNT = 40;
const CHART_TITLE = "Simulated Quarters for Search & Email";
const VB_W = 698;
const VB_H = 436;
const PAD_L = 64;
const PAD_R = 28;
const PAD_T = 64;
const PAD_B = 48;
const PLOT_W = VB_W - PAD_L - PAD_R;
const PLOT_H = VB_H - PAD_T - PAD_B;

const FILLS = ["var(--accent)", "#6BB8E8", "#155e8f", "#6b3a6b"];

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

function labelFor(name: string): string {
  return name.replace(/\b\w/g, (letter) => letter.toUpperCase());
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
  const plotY = PAD_T;
  const axisY = plotY + PLOT_H;
  const dollarTicks = [0, 1, 2, 3, 4].map((i) => lo + (span * i) / 4);
  const yTicks = [yTop, yTop / 2, 0];
  const limitX = xOf(atLeast);
  const unitLabel = labelFor(unit);
  const limitLabel = `${formatTick(atLeast)} ${unitLabel}`;
  const fills = candidates.map((_, index) => FILLS[index] ?? "var(--accent)");
  const slot = PLOT_W / BIN_COUNT;
  const legendW = 112;
  const legendH = 12 + candidates.length * 22;
  const legendX = PAD_L + PLOT_W - legendW - 8;
  const legendY = plotY + 8;

  return (
    <figure data-capstone="outcome-chart" className="mb-6 overflow-x-auto rounded-lg border border-line bg-surface p-4">
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${CHART_TITLE}. Vertical line at ${limitLabel}.`}
      >
        <title>{`${CHART_TITLE}. Vertical line at ${limitLabel}.`}</title>
        <text
          x={VB_W / 2}
          y={26}
          fill="var(--ink)"
          fontSize="16"
          fontWeight="700"
          textAnchor="middle"
          textDecoration="underline"
        >
          {CHART_TITLE}
        </text>
        <text
          x={16}
          y={plotY + PLOT_H / 2}
          fill="var(--muted)"
          fontSize="12"
          textAnchor="middle"
          transform={`rotate(-90 16 ${plotY + PLOT_H / 2})`}
        >
          Quarters
        </text>

        <line x1={PAD_L} y1={axisY} x2={PAD_L + PLOT_W} y2={axisY} stroke="var(--line)" />
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD_L}
              y1={axisY - (tick / yTop) * (PLOT_H - 2)}
              x2={PAD_L + PLOT_W}
              y2={axisY - (tick / yTop) * (PLOT_H - 2)}
              stroke="var(--line)"
            />
            <text
              x={PAD_L - 8}
              y={axisY - (tick / yTop) * (PLOT_H - 2) + 4}
              fill="var(--muted)"
              fontSize="11"
              textAnchor="end"
            >
              {formatTick(tick)}
            </text>
          </g>
        ))}

        {counts.map((seriesCounts, s) =>
          seriesCounts.map((count, i) => {
            const h = (count / yTop) * (PLOT_H - 2);
            return (
              <rect
                key={`${candidates[s]?.id ?? s}-${i}`}
                x={PAD_L + i * slot + 0.4}
                y={axisY - h}
                width={Math.max(0.5, slot - 0.8)}
                height={h}
                fill={fills[s]}
                fillOpacity={0.55}
              />
            );
          }),
        )}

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
          y1={plotY}
          x2={limitX}
          y2={axisY}
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <rect x={limitX - 74} y={plotY + 6} width={148} height={16} fill="var(--surface)" />
        <text x={limitX} y={plotY + 18} fill="var(--ink)" fontSize="12" fontWeight="600" textAnchor="middle">
          {limitLabel}
        </text>
        <text x={PAD_L + PLOT_W / 2} y={VB_H - 8} fill="var(--muted)" fontSize="12" textAnchor="middle">
          {unitLabel}
        </text>

        <g>
          <rect
            x={legendX}
            y={legendY}
            width={legendW}
            height={legendH}
            rx="4"
            fill="var(--surface)"
            stroke="var(--ink)"
          />
          {candidates.map((candidate, index) => (
            <g key={candidate.id}>
              <rect
                x={legendX + 12}
                y={legendY + 14 + index * 22}
                width={14}
                height={10}
                fill={fills[index]}
                fillOpacity={0.85}
              />
              <text x={legendX + 32} y={legendY + 23 + index * 22} fill="var(--ink)" fontSize="12">
                {labelFor(candidate.label)}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}
