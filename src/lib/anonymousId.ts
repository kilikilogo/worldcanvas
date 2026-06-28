const STORAGE_KEY = "worldcanvas.anonymousId";

export function getAnonymousId(): string {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) return existing;

  const id = `anon_${crypto.randomUUID()}`;
  localStorage.setItem(STORAGE_KEY, id);
  return id;
}
