import type { Row } from "@/lib/capstone-helpers";

/**
 * One dot per history row. Columns are channel and spend, so low and high
 * weeks for each channel sit side by side. The vertical position is that
 * week's revenue.
 */

const VB_W = 680;
const VB_H = 340;
const PAD_L = 64;
const PAD_R = 20;
const PAD_T = 36;
const PAD_B = 32;
const PLOT_W = VB_W - PAD_L - PAD_R;
const PLOT_H = VB_H - PAD_T - PAD_B;

function formatTick(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function HistoryChart({ history }: { history: Row[] }) {
  const rows = history.map((row) => ({
    channel: String(row.channel),
    spend: String(row.spend),
    revenue: Number(row.revenue),
  }));

  const channels: string[] = [];
  const spends: string[] = [];
  for (const row of rows) {
    if (!channels.includes(row.channel)) channels.push(row.channel);
    if (!spends.includes(row.spend)) spends.push(row.spend);
  }
  const spendOrder = [...spends].sort((a, b) => {
    const rank = (spend: string) => (spend === "low" ? 0 : spend === "high" ? 1 : 2);
    return rank(a) - rank(b) || a.localeCompare(b);
  });
  const groups = channels.flatMap((channel) =>
    spendOrder
      .filter((spend) => rows.some((row) => row.channel === channel && row.spend === spend))
      .map((spend) => ({ channel, spend }))
  );

  let lo = rows[0]?.revenue ?? 0;
  let hi = lo;
  for (const row of rows) {
    if (row.revenue < lo) lo = row.revenue;
    if (row.revenue > hi) hi = row.revenue;
  }
  const pad = (hi - lo) * 0.08 || 1;
  lo -= pad;
  hi += pad;
  const span = hi - lo || 1;
  const yOf = (revenue: number) => PAD_T + ((hi - revenue) / span) * PLOT_H;
  const xOf = (index: number) => PAD_L + ((index + 0.5) / Math.max(groups.length, 1)) * PLOT_W;
  const step = 2_000;
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  const fills = ["var(--accent)", "var(--ink)"];

  return (
    <figure
      data-capstone="all-data-chart"
      data-points={history.length}
      className="mt-8 rounded-lg border border-line bg-surface p-4"
    >
      <h2 className="mb-3 text-center font-heading text-xl font-bold">Weekly Revenue - Search vs. Email (all-runs)</h2>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Past weeks of revenue by channel and spend. ${history.length} weeks.`}
      >
        <title>{`Past weeks of revenue by channel and spend. ${history.length} weeks.`}</title>
        <text
          x={14}
          y={PAD_T + PLOT_H / 2}
          fill="var(--muted)"
          fontSize="12"
          textAnchor="middle"
          transform={`rotate(-90 14 ${PAD_T + PLOT_H / 2})`}
        >
          revenue
        </text>

        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD_L}
              y1={yOf(tick)}
              x2={PAD_L + PLOT_W}
              y2={yOf(tick)}
              stroke="var(--line)"
            />
            <text x={PAD_L - 8} y={yOf(tick) + 4} fill="var(--muted)" fontSize="11" textAnchor="end">
              {formatTick(tick)}
            </text>
          </g>
        ))}

        {channels.map((channel) => {
          const indexes = groups.flatMap((group, index) => (group.channel === channel ? [index] : []));
          const x = (xOf(indexes[0]) + xOf(indexes[indexes.length - 1])) / 2;
          return (
            <text key={channel} x={x} y={16} fill="var(--ink)" fontSize="14" fontWeight="600" textAnchor="middle">
              {channel}
            </text>
          );
        })}

        {groups.map((group, index) => {
          const members = rows.filter((row) => row.channel === group.channel && row.spend === group.spend);
          const fill = fills[channels.indexOf(group.channel)] ?? "var(--accent)";
          return (
            <g key={`${group.channel}-${group.spend}`}>
              <text x={xOf(index)} y={PAD_T + PLOT_H + 18} fill="var(--muted)" fontSize="12" textAnchor="middle">
                {group.spend}
              </text>
              {members.map((row, i) => (
                <circle
                  key={i}
                  cx={xOf(index) + ((i % 3) - 1) * 5}
                  cy={yOf(row.revenue)}
                  r={4.5}
                  fill={fill}
                  fillOpacity={group.channel === channels[0] ? 0.9 : 0.45}
                />
              ))}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
