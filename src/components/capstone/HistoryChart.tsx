import type { Row } from "@/lib/capstone-helpers";

/**
 * One dot per history row. Low and high spend share the same columns, and
 * color shows the channel. The vertical position is that week's revenue.
 */

const VB_W = 680;
const VB_H = 380;
const PAD_L = 78;
const PAD_R = 16;
const PAD_T = 42;
const PAD_B = 52;
const PLOT_W = VB_W - PAD_L - PAD_R;
const PLOT_H = VB_H - PAD_T - PAD_B;

const FILLS = ["var(--accent)", "#6BB8E8", "#155e8f", "#6b3a6b"];

function formatTick(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

function labelFor(channel: string): string {
  return channel.charAt(0).toUpperCase() + channel.slice(1);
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
  const groups = [...spends].sort((a, b) => {
    const rank = (spend: string) => (spend === "low" ? 0 : spend === "high" ? 1 : 2);
    return rank(a) - rank(b) || a.localeCompare(b);
  });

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
  const axisNameX = groups.length >= 2 ? (xOf(0) + xOf(groups.length - 1)) / 2 : PAD_L + PLOT_W / 2;
  const legendW = 96;
  const legendH = 16 + channels.length * 20;
  const legendX = PAD_L + PLOT_W - legendW;
  const legendY = PAD_T + 8;
  const step = 2_000;
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);

  return (
    <figure
      data-capstone="all-data-chart"
      data-points={history.length}
      className="mt-8 mb-6 rounded-lg border border-line bg-surface p-4"
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`High vs Low Spend for Both Channels. ${history.length} weeks. Color shows ${channels.map(labelFor).join(" and ")}.`}
      >
        <title>High vs Low Spend for Both Channels</title>
        <text
          x={VB_W / 2}
          y={24}
          fill="var(--ink)"
          fontSize="16"
          fontWeight="700"
          textAnchor="middle"
          textDecoration="underline"
        >
          High vs Low Spend for Both Channels
        </text>
        <text
          x={18}
          y={PAD_T + PLOT_H / 2}
          fill="var(--muted)"
          fontSize="12"
          textAnchor="middle"
          transform={`rotate(-90 18 ${PAD_T + PLOT_H / 2})`}
        >
          Revenue (Dollars)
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

        {groups.map((spend, index) => (
          <g key={spend}>
            <text x={xOf(index)} y={PAD_T + PLOT_H + 18} fill="var(--muted)" fontSize="12" textAnchor="middle">
              {labelFor(spend)}
            </text>
            {channels.map((channel, channelIndex) => {
              const members = rows.filter((row) => row.channel === channel && row.spend === spend);
              const fill = FILLS[channelIndex] ?? "var(--accent)";
              const side = (channelIndex - (channels.length - 1) / 2) * 12;
              return members.map((row, i) => (
                <circle
                  key={`${channel}-${i}`}
                  cx={xOf(index) + side + ((i % 3) - 1) * 4}
                  cy={yOf(row.revenue)}
                  r={4.5}
                  fill={fill}
                  stroke="var(--surface)"
                  strokeWidth="1"
                />
              ));
            })}
          </g>
        ))}

        <text x={axisNameX} y={PAD_T + PLOT_H + 38} fill="var(--ink)" fontSize="12" fontWeight="600" textAnchor="middle">
          Spend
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
          {channels.map((channel, index) => (
            <g key={channel}>
              <circle cx={legendX + 16} cy={legendY + 16 + index * 20} r="4.5" fill={FILLS[index] ?? "var(--accent)"} />
              <text x={legendX + 28} y={legendY + 20 + index * 20} fill="var(--ink)" fontSize="12">
                {labelFor(channel)}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}
