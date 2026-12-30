export function asError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value));
}

export function duplicateKey(value: unknown): boolean {
  return value instanceof Error && 'code' in value && value.code === 11000;
}
