/** Deterministic, crisp QR-style illustration for the payment simulation (not a scannable code). */
const SIZE = 25;

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function inFinder(x: number, y: number): boolean {
  return (x < 8 && y < 8) || (x >= SIZE - 8 && y < 8) || (x < 8 && y >= SIZE - 8);
}

export function QrArt({ value, className }: { value: string; className?: string }) {
  let s = hash(value) || 1;
  const next = () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
  const cells: string[] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const r = next();
      if (!inFinder(x, y) && r > 0.52) cells.push(`M${x} ${y}h1v1h-1z`);
    }
  }
  const finders: Array<[number, number]> = [
    [0, 0],
    [SIZE - 7, 0],
    [0, SIZE - 7],
  ];
  return (
    <svg
      viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Ilustrasi kode QRIS"
      className={className}
    >
      <rect x={-2} y={-2} width={SIZE + 4} height={SIZE + 4} fill="#FFFFFF" />
      <path d={cells.join("")} fill="#1C1917" />
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={7} height={7} fill="#1C1917" />
          <rect x={x + 1} y={y + 1} width={5} height={5} fill="#FFFFFF" />
          <rect x={x + 2} y={y + 2} width={3} height={3} fill="#1C1917" />
        </g>
      ))}
    </svg>
  );
}
