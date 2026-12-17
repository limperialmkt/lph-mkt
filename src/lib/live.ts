export function noteLocalChange(): void {
  window.dispatchEvent(new Event("lph-local-change"));
}
