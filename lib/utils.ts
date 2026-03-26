export function formatUSDC(base?: string | number) {
  const n = Number(base ?? 0) / 1e6;
  return `${n.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDC`;
}
