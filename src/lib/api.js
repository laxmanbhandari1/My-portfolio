export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Streams the assistant's reply as plain text chunks via onChunk(text).
// Returns the full accumulated reply when done.
export async function streamChat(messages, sessionId, onChunk) {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, session_id: sessionId }),
  });
  if (!res.ok || !res.body) {
    throw new Error(`Chat request failed (${res.status})`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    full += chunk;
    onChunk(chunk, full);
  }
  return full;
}

// Formspree delivers submissions to the email address configured in your
// Formspree dashboard. The form ID is public; never put passwords here.
export async function sendContact({ name, email, message, website = "" }) {
  const formId = (process.env.NEXT_PUBLIC_FORMSPREE_ID || "").trim();
  if (!/^[a-zA-Z0-9]+$/.test(formId) || formId === "YOUR_FORM_ID") {
    throw new Error("Contact delivery is not configured yet. Please email me directly.");
  }
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim();
  const cleanMessage = String(message || "").trim();
  if (!cleanName || !cleanEmail || !cleanMessage) {
    throw new Error("Please fill in your name, email and message.");
  }
  if (cleanName.length > 120 || cleanEmail.length > 254 || cleanMessage.length > 5000) {
    throw new Error("Please shorten your message and try again (5,000 characters maximum).");
  }
  const body = new FormData();
  body.append("name", cleanName);
  body.append("email", cleanEmail);
  body.append("message", cleanMessage);
  body.append("_gotcha", website);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`https://formspree.io/f/${formId}`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      if (res.status === 429) throw new Error("Too many submissions. Please try again later.");
      const reason = data.errors?.map?.(item => item.message).filter(Boolean).join(" ");
      throw new Error(reason || "We could not send your message. Please try again or email me directly.");
    }
    return data;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Delivery is taking too long. Check your connection and try again.");
    if (err instanceof TypeError) throw new Error("Could not connect to the contact service. Check your internet connection.");
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
