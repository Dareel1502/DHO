export async function trackEvent(type, payload = {}) {
  try {
    await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, payload }),
    });
  } catch {
    // Silent fallback so visitor UX is never affected
  }
}
