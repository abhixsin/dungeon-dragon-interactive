export function QrCodeSvg({
  seed,
  size = 68,
}: {
  seed: string;
  size?: number;
}) {
  const grid = 9;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const inTopLeftFinder = x < 3 && y < 3;
      const inTopRightFinder = x >= grid - 3 && y < 3;
      const inBottomLeftFinder = x < 3 && y >= grid - 3;

      if (inTopLeftFinder || inTopRightFinder || inBottomLeftFinder) {
        const lx = x >= grid - 3 ? x - (grid - 3) : x;
        const ly = y >= grid - 3 ? y - (grid - 3) : y;
        if (lx === 0 || lx === 2 || ly === 0 || ly === 2 || (lx === 1 && ly === 1)) {
          cells.push({ x, y });
        }
      } else {
        const bit = ((hash >>> ((x * 5 + y * 3) % 28)) ^ (x * 7 + y * 11)) & 1;
        if (bit === 1) cells.push({ x, y });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      className="rounded-lg bg-white p-1 text-[#040202]"
      aria-label={`QR code for ${seed}`}
    >
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={0.92}
          height={0.92}
          rx={0.18}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
