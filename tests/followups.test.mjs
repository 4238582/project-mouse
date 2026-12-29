// Run: node --test tests/followups.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.split('// FU-LOGIC-START')[1].split('// FU-LOGIC-END')[0];
const { fuPlan, fuMessage, fuLang } = new Function(src + '; return { fuPlan, fuMessage, fuLang };')();
const now = new Date(2026, 11, 29, 10).getTime(), ago = d => now - d * 86400000;
const cars = [{ id: 1, year: 2024, make: 'Hyundai', model: 'Kona' }, { id: 2, year: 2022, make: 'Hyundai', model: 'Tucson', sold: true }, { id: 3, year: 2023, make: 'Hyundai', model: 'Tucson' }, { id: 4, year: 2020, make: 'Kia', model: 'Rio', sold: true }];
const P = o => ({ key: 'a', name: 'MARC-ANDRÉ Roy', phone: '(819) 555-0101', addedAt: ago(1), ...o });
const kind = (o, ev = []) => fuPlan([P(o)], ev, cars, now)[0]?.kind;

test('timing: 1st now, then 2, 5 and 14 days, then never', () => {
  assert.equal(kind({}), 'new');
  const f = (count, d) => kind({ addedAt: ago(40), followUp: { count, lastAt: ago(d) } });
  assert.deepEqual([f(1, 1), f(1, 2), f(2, 4), f(2, 5), f(3, 13), f(3, 14), f(4, 30)], [undefined, 'second', undefined, 'third', undefined, 'last', undefined]);
});
test('never suggests people who said stop, bought, have no phone, or are over 6 months old', () => {
  for (const o of [{ doNotMarket: true }, { bought: true }, { phone: '' }, { phone: '555-0101' }, { addedAt: ago(181) }]) assert.equal(kind(o), undefined);
  assert.equal(kind({ addedAt: ago(170) }), 'old');
});
test('stop applies to the phone number, even on another sheet; same phone shows once', () => {
  const two = [P({}), P({ key: 'b', phone: '+18195550101', addedAt: ago(9) })];
  assert.equal(fuPlan(two, [], cars, now).length, 1);
  two[1].doNotMarket = true; assert.equal(fuPlan(two, [], cars, now).length, 0);
});
test('a reply pauses, then checks in after 4 days; a new inquiry starts over', () => {
  assert.equal(kind({ addedAt: ago(20), followUp: { count: 0, lastAt: ago(5), repliedAt: ago(3) } }), undefined);
  assert.equal(kind({ addedAt: ago(20), followUp: { count: 0, lastAt: ago(5), repliedAt: ago(4) } }), 'checkin');
  assert.equal(kind({ addedAt: ago(1), followUp: { count: 4, lastAt: ago(60) } }), 'new');
});
test('snooze, and appointment reminders', () => {
  assert.equal(kind({ followUp: { snoozeUntil: now + 1000 } }), undefined);
  const ev = (date, id = 'e') => [{ id, leadId: 'a', type: 'appointment', date, time: '14:30' }];
  assert.equal(kind({}, ev('2026-12-30')), 'appt'); assert.equal(kind({}, ev('2027-01-04')), undefined);
  assert.equal(kind({ followUp: { apptId: 'e' } }, ev('2026-12-30')), undefined);
  const i = fuPlan([P({})], ev('2026-12-30'), cars, now)[0];
  assert.match(fuMessage(i, 'fr'), /demain à 14 h 30/); assert.match(fuMessage(i, 'en'), /tomorrow at 2:30 pm/);
});
test('messages: name, car, sold cars, opt-out, both languages', () => {
  const m = (o, l) => fuMessage(fuPlan([P(o)], [], cars, now)[0], l);
  assert.match(m({ linkedCarId: '1' }, 'fr'), /^Bonjour Marc-André, .*Hyundai Kona 2024/); assert.match(m({ linkedCarId: 1 }, 'en'), /2024 Hyundai Kona.*STOP/);
  assert.match(m({ linkedCarId: 2 }, 'en'), /sold, but I also have a 2023/); assert.match(m({ linkedCarId: 4 }, 'fr'), /vendu, mais je peux/);
  for (const o of [{}, { linkedCarId: 1 }, { linkedCarId: 2 }, { name: '' }, { addedAt: ago(30) }, { milestones: { visite: { at: ago(1) } } }, ...[1, 2, 3].map(c => ({ addedAt: ago(50), followUp: { count: c, lastAt: ago(20) } }))])
    for (const l of ['fr', 'en']) { const x = m(o, l); console.log(l, x.length, x); assert.match(x, /STOP/); assert.doesNotMatch(x, /undefined|null/); }
});
test('language guess', () => {
  assert.equal(fuLang({ message: 'Hi, is the Kona still available?' }), 'en'); assert.equal(fuLang({ message: 'Bonjour, est-il encore disponible?' }), 'fr');
  assert.equal(fuLang({}), 'fr'); assert.equal(fuLang({ langue: 'fr', message: 'Hi is the' }), 'fr');
});

test('calls: green, red, count, lost after 5', () => {
  const code = html.split('// CALL-LOGIC-START')[1].split('// CALL-LOGIC-END')[0].replace(/^[^\n]*\n/, '');
  const { aicOutcome, aicStatus } = new Function(code + '; return { aicOutcome, aicStatus };')();
  const o = x => ({ direction: 'outbound', ...x }), miss = o({ dialStatus: 'no_answer' }), hit = o({ dialStatus: 'answered', answeredBy: 'human' });
  assert.deepEqual([{}, hit, miss, o({ dialStatus: 'answered', answeredBy: 'voicemail' }), o({ endReason: 'dial_failed' }), o({ dialStatus: 'answered' }), o({ analyzedAt: 'x', transcript: [{ who: 'ai' }] }), o({ transcript: [{ who: 'client' }] })].map(aicOutcome),
    ['yes', 'yes', 'no_answer', 'voicemail', 'no_answer', 'wait', 'silent', 'yes']);
  assert.deepEqual(aicStatus(Array(4).fill(miss)), { light: 'no', times: 4 }); assert.deepEqual(aicStatus(Array(5).fill(miss)), { light: 'lost', times: 5 });
  assert.equal(aicStatus([...Array(6).fill(miss), hit]).light, 'yes'); assert.equal(aicStatus([o({ dialStatus: 'answered' })]).light, 'wait');
});
