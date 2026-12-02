import type { DagNode } from "@/lib/capstone-helpers";

/**
 * The recipe as boxes and arrows. Once-per-run nodes sit on top, each week
 * in the middle, and the results on the bottom, so every arrow points down.
 * Each box holds the node's id.
 */

const BOX_W = 176;
const BOX_H = 44;
const GAP_X = 64;
const GAP_Y = 36;
const PAD = 16;

const rowOf = (repeat: DagNode["repeat"]) => (repeat === "once" ? 0 : repeat === "result" ? 2 : 1);

export function RecipeDag({ nodes, edges }: { nodes: DagNode[]; edges: [string, string][] }) {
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
      x: originX + index * (BOX_W + GAP_X),
      y,
    }));
  });
  const vbH = cursorY - GAP_Y + PAD;
  const byId = new Map(boxes.map((box) => [box.id, box]));

  return (
    <figure
      data-capstone="dag"
      data-nodes={nodes.length}
      className="mt-8 overflow-x-auto rounded-lg border border-line bg-surface p-4"
    >
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="mx-auto h-auto w-full max-w-xl" role="img" aria-label={`Recipe with ${nodes.length} nodes.`}>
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

        {boxes.map((box) => (
          <g key={box.id}>
            <rect x={box.x} y={box.y} width={BOX_W} height={BOX_H} rx="6" fill="#f0f8ff" stroke="var(--ink)" />
            <text
              x={box.x + BOX_W / 2}
              y={box.y + BOX_H / 2 + 4}
              fill="var(--ink)"
              fontSize="13"
              fontWeight="600"
              textAnchor="middle"
            >
              {box.id}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
