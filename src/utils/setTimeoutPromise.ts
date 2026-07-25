export function setTimeoutPromise(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
