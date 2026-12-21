export const META_SYNC_EMAIL = "limperialhome.mkt2@gmail.com";

export function isMetaSyncAdmin(email: string | null | undefined): boolean {
  return (email ?? "").trim().toLowerCase() === META_SYNC_EMAIL;
}
