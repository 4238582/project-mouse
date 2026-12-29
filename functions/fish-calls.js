// Phone-agent calls (Fish AI) → Swiftly's owner-only "AI Calls" page. Pure code, no database:
// see fishCall in index.js. Webhook format: https://docs.fish.audio/agents/monitor/webhooks
const crypto = require("crypto");

const MAX_AGE_S = 5 * 60;

// Header: "t=<unix>,v1=<hex>[,v1=<hex>]", HMAC-SHA256 over "<t>." + the raw body.
function verify(rawBody, header, secret, nowMs = Date.now()) {
  if (!secret || !header || !rawBody) return false;
  const parts = String(header).split(",").map((p) => p.trim().split("="));
  const t = (parts.find(([k]) => k === "t") || [])[1];
  if (!/^\d+$/.test(t || "") || Math.abs(nowMs / 1000 - Number(t)) > MAX_AGE_S) return false;
  const want = crypto.createHmac("sha256", secret).update(`${t}.`).update(rawBody).digest();
  return parts.some(([k, v]) => {
    if (k !== "v1" || !/^[0-9a-f]{64}$/i.test(v || "")) return false;
    return crypto.timingSafeEqual(Buffer.from(v, "hex"), want);
  });
}

const digits = (s) => String(s || "").replace(/\D/g, "");

// Returns { id, call } to merge into users/{uid}/aiCalls/{id}, or null for events we don't keep.
function toCall(payload, ownNumber) {
  const s = payload && payload.session;
  const id = s && String(s.session_id || s.id || "");
  if (!/^[\w-]{1,200}$/.test(id || "") || !["call.ended", "call.analyzed", "phone_call.dial_finished"].includes(payload.event)) return null;
  // Which of the two numbers is the client differs between inbound and outbound: it's the one that isn't ours.
  const own = digits(ownNumber);
  const numbers = [s.caller_number, s.dialed_number].map((n) => String(n || "").slice(0, 30));
  const call = {
    phone: numbers.find((n) => digits(n) && digits(n) !== own) || "",
    direction: s.direction === "outbound" ? "outbound" : "inbound",
    agent: String(s.agent_name || "").slice(0, 100),
    startedAt: String(s.started_at || "").slice(0, 40),
    seconds: Number(s.duration_seconds) || 0,
    endReason: String(s.end_reason || "").slice(0, 60),
  };
  // Outbound calls: did it ring through (answered, busy, no_answer, failed), and did a person or a
  // voicemail pick up? Fish only knows the second part once the call is over.
  const dial = String(payload.dial_status || s.dial_status || "").slice(0, 20);
  const by = String(s.answered_by || payload.answered_by || "").slice(0, 20);
  if (dial) call.dialStatus = dial;
  if (by && by !== "unknown") call.answeredBy = by;
  if (payload.event === "phone_call.dial_finished") {
    if (dial === "answered") { // the end-of-call event may already be saved: don't overwrite its length or reason
      delete call.seconds; delete call.endReason;
      if (!call.startedAt) delete call.startedAt;
    } else if (!call.startedAt) call.startedAt = String(s.created_at || new Date().toISOString()).slice(0, 40);
  }
  if (payload.event === "call.analyzed") {
    const a = payload.analysis || {};
    call.notes = String(a.summary || "").slice(0, 10000);
    call.notesStatus = String(a.status || "").slice(0, 20);
    call.analyzedAt = String(a.finished_at || "").slice(0, 40);
    call.transcript = (Array.isArray(payload.items) ? payload.items : [])
      .filter((i) => i && i.type === "message" && ["user", "assistant"].includes(i.role) && typeof i.content === "string" && i.content.trim())
      .slice(0, 400)
      .map((i) => ({ who: i.role === "user" ? "client" : "ai", text: i.content.slice(0, 2000) }));
  }
  return { id, call };
}

module.exports = { verify, toCall };
