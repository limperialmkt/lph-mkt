export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export function appPath(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (!BASE_PATH) return clean;
  if (clean === "/") return `${BASE_PATH}/`;
  return `${BASE_PATH}${clean}`;
}

export function publicAsset(path: string): string {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return appPath(path);
}

export function goHome(): void {
  window.location.href = appPath("/");
}

export function goTo(path: string): void {
  window.location.href = appPath(path);
}
