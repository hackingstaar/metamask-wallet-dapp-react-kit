/**
 * Validation utility functions.
 * Input validation for addresses, amounts, chain IDs, etc.
 */

/**
 * Check if a string is a valid Ethereum hex address (checksummed or not).
 */
export function isValidAddress(address: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(address);
}

/**
 * Check if a string is a valid transaction hash.
 */
export function isValidTxHash(hash: string): boolean {
  return /^0x[0-9a-fA-F]{64}$/.test(hash);
}

/**
 * Check if a string represents a positive decimal number.
 */
export function isPositiveAmount(amount: string): boolean {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0;
}

/**
 * Check if a string is a valid CAIP-2 EVM scope (eip155:N).
 */
export function isValidEvmScope(scope: string): boolean {
  return /^eip155:\d+$/.test(scope);
}

/**
 * Validate that a number is a valid chainId (positive integer).
 */
export function isValidChainId(chainId: number): boolean {
  return Number.isInteger(chainId) && chainId > 0;
}

/**
 * Check if a string is a valid 0x-prefixed hex string.
 */
export function isHexString(value: string): boolean {
  return /^0x[0-9a-fA-F]*$/.test(value);
}

/**
 * Check if MetaMask (window.ethereum) is available.
 */
export function isMetaMaskAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as Window & { ethereum?: { isMetaMask?: boolean } }).ethereum !== 'undefined' &&
    !!(window as Window & { ethereum?: { isMetaMask?: boolean } }).ethereum?.isMetaMask
  );
}
