import { kg, type CenterResult } from "@/constants/mfca";

const STROKE_PER_KG = 0.07;
const MAIN_Y = 120;
const NODE_W = 40;
const NODE_X = [128, 288, 448];
const SEGMENTS: [number, number][] = [
  [8, 128],
  [168, 288],
  [328, 448],
  [488, 632],
];

const flowCss = `
@keyframes mfca-flow { to { stroke-dashoffset: -32; } }
.mfca-flow { stroke-dasharray: 3 13; animation: mfca-flow 1.4s linear infinite; }
@media (prefers-reduced-motion: reduce) { .mfca-flow { animation: none; } }
`;

function Stream({ x1, y1, x2, y2, qty, color }: { x1: number; y1: number; x2: number; y2: number; qty: number; color: string }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeOpacity={0.85} strokeWidth={qty * STROKE_PER_KG} />
      <line className="mfca-flow" x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={0.55} strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

export function FlowDiagram({ centers }: { centers: CenterResult[] }) {
  const quantities = [centers[0].qtyIn, ...centers.map((c) => c.qtyOut)];
  const output = quantities[quantities.length - 1];

  return (
    <svg
      viewBox="0 0 640 310"
      className="h-auto w-full"
      role="img"
      aria-label={`Diagram aliran massa: ${kg(quantities[0])} bahan masuk, ${kg(output)} menjadi produk jadi, sisanya keluar sebagai limbah di tiap pusat kuantitas`}
    >
      <style>{flowCss}</style>

      {SEGMENTS.map(([x1, x2], i) => (
        <g key={x1}>
          <Stream x1={x1} y1={MAIN_Y} x2={x2} y2={MAIN_Y} qty={quantities[i]} color="#26734D" />
          <text x={(x1 + x2) / 2} y={66} textAnchor="middle" fontSize="11" fontFamily="ui-monospace, monospace" fill="#174A35">
            {kg(quantities[i])}
          </text>
        </g>
      ))}

      {centers.map((c, i) => {
        const cx = NODE_X[i] + NODE_W / 2;
        return (
          <g key={c.id}>
            <rect x={NODE_X[i]} y={70} width={NODE_W} height={100} rx={8} fill="#174A35" />
            <text x={cx} y={125} textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">
              QC{c.id}
            </text>
            <text x={cx} y={56} textAnchor="middle" fontSize="10" fill="#174A35">
              {c.name}
            </text>
            <Stream x1={cx} y1={170} x2={cx} y2={262} qty={c.qtyWaste} color="#B83B3B" />
            <text x={cx} y={282} textAnchor="middle" fontSize="11" fontFamily="ui-monospace, monospace" fill="#B83B3B">
              {kg(c.qtyWaste)}
            </text>
          </g>
        );
      })}

      <text x={560} y={170} textAnchor="middle" fontSize="10" fill="#237A4B">
        Produk jadi
      </text>
      <text x={8} y={282} fontSize="10" fill="#B83B3B">
        Produk negatif
      </text>
    </svg>
  );
}