// Run: node --test functions/fish-calls.test.js
const test = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");
const { verify, toCall } = require("./fish-calls");

const NOW = 1_800_000_000_000, T = NOW / 1000, body = Buffer.from('{"a":"é"}');
const sign = (t, secret = "s3cret") => crypto.createHmac("sha256", secret).update(`${t}.`).update(body).digest("hex");

test("accepts a real signature, including during a secret change", () => {
  assert.ok(verify(body, `t=${T},v1=${sign(T)}`, "s3cret", NOW));
  assert.ok(verify(body, `t=${T},v1=${sign(T, "new")},v1=${sign(T)}`, "s3cret", NOW));
});

test("refuses forged, edited, old, missing or malformed signatures", () => {
  assert.ok(!verify(body, `t=${T},v1=${sign(T, "wrong")}`, "s3cret", NOW));
  assert.ok(!verify(Buffer.from("{}"), `t=${T},v1=${sign(T)}`, "s3cret", NOW));
  assert.ok(!verify(body, `t=${T - 301},v1=${sign(T - 301)}`, "s3cret", NOW));
  for (const h of [undefined, "", "t=,v1=", `t=${T},v1=zz`, "junk"]) assert.ok(!verify(body, h, "s3cret", NOW));
  assert.ok(!verify(body, `t=${T},v1=${sign(T, "")}`, "", NOW));
});

const session = { session_id: "sess_1", caller_number: "+18195550100", dialed_number: "+18195812653", direction: "inbound", started_at: "2026-12-28T12:19:00Z", duration_seconds: 41 };

test("keeps notes and transcript, with the client's number either way round", () => {
  const p = { event: "call.analyzed", session, analysis: { status: "completed", summary: "Name: X" }, items: [
    { type: "message", role: "assistant", content: "Hello!" }, { type: "tool_call", content: "x" }, { type: "message", role: "user", content: "Bonjour" }] };
  const { id, call } = toCall(p, "+18195812653");
  assert.equal(id, "sess_1");
  assert.equal(call.phone, "+18195550100");
  assert.equal(call.notes, "Name: X");
  assert.deepEqual(call.transcript, [{ who: "ai", text: "Hello!" }, { who: "client", text: "Bonjour" }]);
  const flipped = { ...session, caller_number: "+18195812653", dialed_number: "+18195550100", direction: "outbound" };
  assert.equal(toCall({ ...p, session: flipped }, "+18195812653").call.phone, "+18195550100");
});

test("unanswered outbound calls are kept; an answered dial never overwrites the finished call", () => {
  const out = { ...session, caller_number: "+18195812653", dialed_number: "+18195550100", direction: "outbound", started_at: null, duration_seconds: null, end_reason: "dial_failed" };
  const miss = toCall({ event: "phone_call.dial_finished", session: out, dial_status: "no_answer", answered_by: null }, "+18195812653").call;
  assert.equal(miss.dialStatus, "no_answer"); assert.equal(miss.phone, "+18195550100"); assert.ok(miss.startedAt); assert.ok(!("answeredBy" in miss));
  const hit = toCall({ event: "phone_call.dial_finished", session: out, dial_status: "answered", answered_by: "unknown" }, "").call;
  for (const k of ["seconds", "endReason", "startedAt", "answeredBy"]) assert.ok(!(k in hit));
  assert.equal(toCall({ event: "call.ended", session: { ...out, answered_by: "voicemail" } }, "").call.answeredBy, "voicemail");
});

test("call.ended never blanks out notes, and other or broken events are ignored", () => {
  const { call } = toCall({ event: "call.ended", session }, "");
  assert.ok(!("notes" in call) && !("transcript" in call));
  for (const p of [null, {}, { event: "call.ended" }, { event: "call.llm_fallback", session }, { event: "call.ended", session: { session_id: "../x" } }]) assert.equal(toCall(p, ""), null);
  assert.deepEqual(toCall({ event: "call.analyzed", session, items: null }, "").call.transcript, []);
});
