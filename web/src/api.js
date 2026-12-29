export const API_BASE = "http://localhost:8000";

export async function getWebsiteData(token, websiteId, signal) {
  const path = websiteId == null ? "" : `/${websiteId}`;
  const res = await fetch(`${API_BASE}/api/v1/websites${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  if (!res.ok) throw new Error("Failed to load website data");
  return res.json();
}
