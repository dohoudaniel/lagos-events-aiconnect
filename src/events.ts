// The three things the chat can do, as plain functions. Nothing here knows about MCP.
// Arguments are `unknown` because a model writes them, so each function checks its own input.

import { CATEGORIES, SAMPLE_EVENTS, type TechEvent } from './data.js';

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

// A copy, so a reservation changes the running demo and never the sample data.
let events: TechEvent[] = structuredClone(SAMPLE_EVENTS);

export function resetEvents(): void {
  events = structuredClone(SAMPLE_EVENTS);
}

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  // 2027-02-30 would roll over to March, so compare it with what was sent.
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export type SearchArgs = { category?: unknown; from?: unknown; to?: unknown; freeOnly?: unknown };

// WORKED EXAMPLE: read this one until you can explain every line.
export function searchEvents(args: SearchArgs): Result<TechEvent[]> {
  const { category, from, to, freeOnly } = args;
  if (category != null && !CATEGORIES.some((known) => known === category)) {
    return fail(`category must be one of ${CATEGORIES.join(', ')}, or left out.`);
  }
  if (from != null && !isDate(from)) {
    return fail('from must be a real date written YYYY-MM-DD, or left out.');
  }
  if (to != null && !isDate(to)) {
    return fail('to must be a real date written YYYY-MM-DD, or left out.');
  }
  const found = events.filter((event) =>
    (category == null || event.category === category)
    && (from == null || event.date >= from)
    && (to == null || event.date <= to)
    && (freeOnly !== true || event.priceNaira === 0));
  return { ok: true, value: structuredClone(found) };
}

// YOUR TURN 1
// Find the event whose id matches. If there is none, fail with a message that tells the model
// to call search_events for valid ids. Return a copy, as searchEvents does.
export function getEvent(args: { id?: unknown }): Result<TechEvent> {
  const event = events.find((candidate) => candidate.id === args.id);
  if (!event) {
    return fail('No event has that id. Call search_events to get valid ids.');
  }
  return { ok: true, value: structuredClone(event) };
}

export type Reservation = { eventId: string; title: string; seats: number; seatsLeft: number };

// YOUR TURN 2
// Check in this order, and fail with a clear message each time:
//   1. the event exists
//   2. seats is a whole number from 1 to 4
//   3. the event is not sold out
//   4. there are enough seats left (say how many are left)
// Only then take the seats from the event and return the reservation.
export function reserveSpot(args: { id?: unknown; seats?: unknown }): Result<Reservation> {
  const { id, seats } = args;
  const event = events.find((candidate) => candidate.id === id);
  if (!event) {
    return fail('No event has that id. Call search_events to get valid ids.');
  }
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1 || seats > 4) {
    return fail('seats must be a whole number from 1 to 4.');
  }
  if (event.seatsLeft === 0) {
    return fail(`${event.title} is sold out.`);
  }
  if (seats > event.seatsLeft) {
    return fail(`Not enough seats: ${event.title} has ${event.seatsLeft} left.`);
  }
  event.seatsLeft -= seats;
  return { ok: true, value: { eventId: event.id, title: event.title, seats, seatsLeft: event.seatsLeft } };
}
