import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { getEvent, reserveSpot, resetEvents, searchEvents } from './events.js';

beforeEach(() => resetEvents());

test('search with no arguments lists every event', () => {
  const result = searchEvents({});
  assert.ok(result.ok);
  assert.equal(result.value.length, 8);
});

test('search combines category and free only', () => {
  const result = searchEvents({ category: 'ai', freeOnly: true });
  assert.ok(result.ok);
  assert.deepEqual(result.value.map((event) => event.id), ['evt-06']);
});

test('search includes both ends of the date range', () => {
  const result = searchEvents({ from: '2027-01-16', to: '2027-01-23' });
  assert.ok(result.ok);
  assert.deepEqual(result.value.map((event) => event.id), ['evt-01', 'evt-02']);
});

test('search refuses an unknown category and an impossible date', () => {
  assert.equal(searchEvents({ category: 'music' }).ok, false);
  assert.equal(searchEvents({ from: '2027-02-30' }).ok, false);
});

test('getEvent finds an event by id', () => {
  const result = getEvent({ id: 'evt-02' });
  assert.ok(result.ok);
  assert.equal(result.value.title, 'Building with AI Agents');
});

test('getEvent points the model to search_events for an unknown id', () => {
  const result = getEvent({ id: 'evt-99' });
  assert.ok(!result.ok);
  assert.match(result.error, /search_events/);
});

test('reserveSpot takes the seats', () => {
  const result = reserveSpot({ id: 'evt-02', seats: 2 });
  assert.ok(result.ok);
  assert.equal(result.value.seatsLeft, 1);
  const after = getEvent({ id: 'evt-02' });
  assert.ok(after.ok);
  assert.equal(after.value.seatsLeft, 1);
});

test('reserveSpot refuses a sold-out event', () => {
  const result = reserveSpot({ id: 'evt-03', seats: 1 });
  assert.ok(!result.ok);
  assert.match(result.error, /sold out/i);
});

test('reserveSpot says how many seats are left and takes none', () => {
  const result = reserveSpot({ id: 'evt-02', seats: 4 });
  assert.ok(!result.ok);
  assert.match(result.error, /3/);
  const after = getEvent({ id: 'evt-02' });
  assert.ok(after.ok);
  assert.equal(after.value.seatsLeft, 3);
});

test('reserveSpot refuses bad seat counts', () => {
  for (const seats of [0, -1, 5, 1.5, '2', null, undefined]) {
    const result = reserveSpot({ id: 'evt-01', seats });
    assert.ok(!result.ok, `seats: ${String(seats)}`);
    assert.match(result.error, /1 to 4/);
  }
});

test('search treats any and empty dates as left out, since some models fill in every input', () => {
  const result = searchEvents({ category: 'any', from: '', to: '', freeOnly: true });
  assert.ok(result.ok);
  assert.deepEqual(result.value.map((event) => event.id), ['evt-01', 'evt-04', 'evt-06', 'evt-08']);
});

test('getEvent returns a copy, so changing it leaves the real event alone', () => {
  const first = getEvent({ id: 'evt-02' });
  assert.ok(first.ok);
  first.value.seatsLeft = 999;

  const second = getEvent({ id: 'evt-02' });
  assert.ok(second.ok);
  assert.equal(second.value.seatsLeft, 3);
});
