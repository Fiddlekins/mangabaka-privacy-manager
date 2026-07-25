export function isValidObject() {
  return (value: unknown): boolean => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
