import type { DagNode } from "@/lib/capstone-helpers";

/**
 * The recipe as boxes and arrows. Once-per-run nodes sit on top, each week
 * in the middle, and the results on the bottom, so every arrow points down.
 * Each box holds a short name. The full sentences are listed underneath.
 */

const BOX_W = 320;
const BOX_H = 44;
const GAP_X = 36;
const GAP_Y = 36;
const PAD = 16;

/** Short names for the boxes. Edit these words; the drawing reads them as written. */
const SHORT_NAMES: Record<string, string> = {
  "avg-extra-search": "Average Extra From Search",
  "avg-extra-email": "Average Extra From Email",
  "extra-search": "One Week Of Extra Search",
  "extra-email": "One Week Of Extra Email",
  "net-gain-search": "Search Gain Over The Quarter",
  "net-gain-email": "Email Gain Over The Quarter",
};

const rowOf = (repeat: DagNode["repeat"]) => (repeat === "once" ? 0 : repeat === "result" ? 2 : 1);

function boxName(node: DagNode): string {
  return SHORT_NAMES[node.id] ?? node.plain.split(".")[0];
}

function formatAverage(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return rounded.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

/** The average listed on this node, or the one it is centered on. */
function listedAverage(node: DagNode, byId: Map<string, DagNode>): number | undefined {
  const mean = node.draw?.mean;
  if (typeof mean === "number") return mean;
  if (typeof mean === "string") {
    const parent = byId.get(mean);
    if (typeof parent?.draw?.mean === "number") return parent.draw.mean;
  }
  return undefined;
}

function boxLabel(
  node: DagNode,
  byId: Map<string, DagNode>,
  edges: [string, string][],
  periodLength: number,
  extraBudget: number
): string {
  const name = boxName(node);
  if (node.repeat === "once") return name;
  if (node.repeat === "result") {
    const averages = edges
      .filter(([, to]) => to === node.id)
      .map(([from]) => byId.get(from))
      .filter((source): source is DagNode => source !== undefined)
      .map((source) => listedAverage(source, byId));
    if (averages.length > 0 && averages.every((average) => average !== undefined)) {
      const total = periodLength * averages.reduce((sum, average) => sum + average, 0) - periodLength * extraBudget;
      return `${name} = (${formatAverage(total)})`;
    }
    return name;
  }
  const average = listedAverage(node, byId);
  return average === undefined ? name : `${name} = (${formatAverage(average)})`;
}

export function RecipeDag({
  nodes,
  edges,
  periodLength,
  extraBudget,
}: {
  nodes: DagNode[];
  edges: [string, string][];
  periodLength: number;
  extraBudget: number;
}) {
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const rows: DagNode[][] = [[], [], []];
  for (const node of nodes) rows[rowOf(node.repeat)].push(node);

  const visible = rows.filter((row) => row.length > 0);
  const colCount = Math.max(...visible.map((row) => row.length), 1);
  const innerW = colCount * BOX_W + (colCount - 1) * GAP_X;
  const vbW = PAD * 2 + innerW;
  let cursorY = PAD;
  const boxes = visible.flatMap((row) => {
    const rowW = row.length * BOX_W + (row.length - 1) * GAP_X;
    const originX = PAD + (innerW - rowW) / 2;
    const y = cursorY;
    cursorY += BOX_H + GAP_Y;
    return row.map((node, index) => ({
      id: node.id,
      plain: node.plain,
      label: boxLabel(node, nodesById, edges, periodLength, extraBudget),
      x: originX + index * (BOX_W + GAP_X),
      y,
    }));
  });
  const vbH = cursorY - GAP_Y + PAD;
  const byId = new Map(boxes.map((box) => [box.id, box]));
  const numberOf = new Map(boxes.map((box, index) => [box.id, index + 1]));

  return (
    <figure
      data-capstone="dag"
      data-nodes={nodes.length}
      className="mt-8 mb-6 rounded-lg border border-line bg-surface p-4"
    >
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        width="100%"
        className="block h-auto"
        role="img"
        aria-label={`Recipe with ${nodes.length} nodes.`}
      >
        <title>{`Recipe with ${nodes.length} nodes.`}</title>
        <defs>
          <marker
            id="capstone-dag-arrow"
            viewBox="0 0 8 8"
            refX="8"
            refY="4"
            markerWidth="8"
            markerHeight="8"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 Z" fill="var(--ink)" />
          </marker>
        </defs>

        {edges.map(([from, to]) => {
          const source = byId.get(from);
          const target = byId.get(to);
          if (!source || !target) return null;
          return (
            <line
              key={`${from}-${to}`}
              x1={source.x + BOX_W / 2}
              y1={source.y + BOX_H}
              x2={target.x + BOX_W / 2}
              y2={target.y}
              stroke="var(--ink)"
              strokeWidth="1.5"
              markerEnd="url(#capstone-dag-arrow)"
            />
          );
        })}

        {boxes.map((box) => {
          const n = numberOf.get(box.id) ?? 0;
          return (
            <g key={box.id}>
              <rect x={box.x} y={box.y} width={BOX_W} height={BOX_H} rx="6" fill="#f0f8ff" stroke="var(--ink)" />
              <circle cx={box.x} cy={box.y} r="11" fill="var(--ink)" />
              <text
                x={box.x}
                y={box.y + 4}
                fill="var(--surface)"
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
              >
                {n}
              </text>
              <text
                x={box.x + BOX_W / 2}
                y={box.y + BOX_H / 2 + 4}
                fill="var(--ink)"
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
              >
                {box.label}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="mt-6 list-decimal space-y-4 pl-5 text-sm">
        {boxes.map((box) => {
          const node = nodesById.get(box.id);
          if (!node) return null;
          const mean = node.draw?.mean;
          return (
            <li key={box.id}>
              <p>{box.plain}</p>
              <dl className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 text-muted sm:grid-cols-3">
                <div>
                  <dt className="inline">Repeat </dt>
                  <dd className="inline font-medium text-ink">{node.repeat}</dd>
                </div>
                {mean !== undefined && (
                  <div>
                    <dt className="inline">Center </dt>
                    <dd className="inline font-medium tabular-nums text-ink">{String(mean)}</dd>
                  </div>
                )}
                {node.draw && (
                  <div>
                    <dt className="inline">Spread </dt>
                    <dd className="inline font-medium tabular-nums text-ink">{node.draw.sd}</dd>
                  </div>
                )}
                {node.basedOn !== undefined && (
                  <div>
                    <dt className="inline">Based on </dt>
                    <dd className="inline font-medium tabular-nums text-ink">{node.basedOn}</dd>
                  </div>
                )}
                {node.option && (
                  <div>
                    <dt className="inline">Option </dt>
                    <dd className="inline font-medium text-ink">{node.option}</dd>
                  </div>
                )}
                {node.compute && (
                  <div className="col-span-2 sm:col-span-3">
                    <dt className="inline">Compute </dt>
                    <dd className="inline font-medium text-ink">{node.compute}</dd>
                  </div>
                )}
              </dl>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
