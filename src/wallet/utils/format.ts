import { Buffer } from 'buffer';
/**
 * Formatting utility functions.
 * Human-readable formatting of balances, addresses, hashes, etc.
 */

/**
 * Format a BigInt wei value to a human-readable ETH string.
 * @example formatEther(1000000000000000000n) // "1.0000"
 */
export function formatEther(wei: bigint, decimals = 4): string {
  const divisor = BigInt(10) ** BigInt(18);
  const whole = wei / divisor;
  const remainder = wei % divisor;
  const fracStr = remainder.toString().padStart(18, '0').slice(0, decimals);
  return `${whole}.${fracStr}`;
}

/**
 * Format a raw token balance with its decimal precision.
 * @param raw - raw balance as bigint
 * @param tokenDecimals - token decimal places (e.g. 6 for USDC)
 * @param displayDecimals - number of decimals to show
 */
export function formatTokenAmount(raw: bigint, tokenDecimals: number, displayDecimals = 4): string {
  const divisor = BigInt(10) ** BigInt(tokenDecimals);
  const whole = raw / divisor;
  const remainder = raw % divisor;
  const fracStr = remainder.toString().padStart(tokenDecimals, '0').slice(0, displayDecimals);
  return `${whole}.${fracStr}`;
}

/**
 * Parse a decimal string amount (e.g. "0.05") to wei BigInt.
 * @param amount - decimal string, e.g. "0.05"
 * @param decimals - token decimals (default 18 for ETH)
 */
export function parseUnits(amount: string, decimals = 18): bigint {
  const [whole, frac = ''] = amount.split('.');
  const fracPadded = frac.slice(0, decimals).padEnd(decimals, '0');
  return BigInt(whole + fracPadded);
}

/**
 * Convert a number/bigint to a 0x-prefixed hex string (for RPC calls).
 */
export function toHex(value: number | bigint): string {
  return `0x${value.toString(16)}`;
}

/**
 * Parse a 0x-prefixed hex string to a BigInt.
 */
export function fromHex(hex: string): bigint {
  return BigInt(hex);
}

/**
 * Truncate an Ethereum address for display: "0x1234...abcd"
 */
export function truncateAddress(address: string, start = 6, end = 4): string {
  if (!address || address.length < start + end + 2) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

/**
 * Truncate a transaction hash for display.
 */
export function truncateHash(hash: string, chars = 8): string {
  if (!hash || hash.length < chars * 2) return hash;
  return `${hash.slice(0, chars)}...${hash.slice(-chars)}`;
}

/**
 * Convert a plain string to its hex representation (for personal_sign).
 */
export function stringToHex(str: string): string {
  return '0x' + Array.from(new TextEncoder().encode(str))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Format a timestamp to a locale date/time string.
 */
export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString();
}

/**
 * Safely decodes ABI-encoded name/symbol strings or bytes32 formats returned by contracts.
 * Resolves empty string if parameter is invalid or call reverted.
 */
export function decodeAbiString(hex: string | undefined): string {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('0x') || hex === '0x') {
    return '';
  }
  const clean = hex.slice(2);
  // If it's short (<= 64 chars), it's likely a bytes32 symbol/name
  if (clean.length <= 64) {
    return Buffer.from(clean.replace(/00+$/, ''), 'hex')
      .toString('utf8')
      .replace(/\0/g, '')
      .trim();
  }
  // Otherwise, layout is: [offset (32 bytes)][length (32 bytes)][value (variable bytes)]
  try {
    const lengthHex = clean.slice(64, 128);
    const length = parseInt(lengthHex, 16);
    const valueHex = clean.slice(128, 128 + length * 2);
    return Buffer.from(valueHex, 'hex')
      .toString('utf8')
      .replace(/\0/g, '')
      .trim();
  } catch {
    // Fallback to simple ascii extraction
    return Buffer.from(clean.replace(/00+$/, ''), 'hex')
      .toString('utf8')
      .replace(/\0/g, '')
      .trim();
  }
}
