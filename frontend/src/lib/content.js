import defaults from "./defaultContent.json";

// Server-side only: loads the content managed in the admin panel.
const BACKEND = process.env.INTERNAL_BACKEND_URL || "http://127.0.0.1:7000";

const withIds = (data) =>
  Object.fromEntries(
    Object.entries(data).map(([type, value]) => [
      type,
      Array.isArray(value) ? value.map((item, i) => ({ _id: `${type}-${i}`, ...item })) : value,
    ])
  );

// Shown while the API has never answered (for example during a build). After that, the last good copy is kept.
let latest = withIds(defaults);

export async function getContent() {
  try {
    const res = await fetch(`${BACKEND}/api/content`, {
      next: { revalidate: 60, tags: ["content"] },
      signal: AbortSignal.timeout(5000),
    });
    const json = await res.json();
    if (json.success && json.data.settings) latest = json.data;
  } catch (err) {
    console.error("Site content could not be loaded, using the last copy:", err.message);
  }
  return latest;
}
