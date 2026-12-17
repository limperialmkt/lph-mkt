export const EDITOR_NAME_KEY = "content-calendar-editor";

export function readEditorName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(EDITOR_NAME_KEY)?.replace(/\s+/g, " ").trim().slice(0, 60) ?? "";
}

export function writeEditorName(raw: string): string {
  const name = raw.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!name) return "";
  localStorage.setItem(EDITOR_NAME_KEY, name);
  window.dispatchEvent(new Event("lph-name"));
  return name;
}
