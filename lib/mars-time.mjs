const YEAR_38_EPOCH = Date.UTC(2024, 10, 12);
const SOL_MILLISECONDS = 86_400_000 * 1.02749125;
const SOLS_PER_MARTIAN_YEAR = 668.6;

export function getMarsTime(timestamp) {
  const elapsed = Math.max(0, timestamp - YEAR_38_EPOCH);
  const sols = elapsed / SOL_MILLISECONDS;
  const solFraction = (elapsed % SOL_MILLISECONDS) / SOL_MILLISECONDS;
  const fractionTicks = Math.floor(solFraction * 10_000);

  return {
    timestamp,
    year: 38 + Math.floor(sols / SOLS_PER_MARTIAN_YEAR),
    sols,
    sol: Math.floor(sols % SOLS_PER_MARTIAN_YEAR),
    solFraction,
    fractionTicks,
    fractionDigits: String(fractionTicks).padStart(4, '0'),
  };
}
