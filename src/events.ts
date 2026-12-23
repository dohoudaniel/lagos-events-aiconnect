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

// Some models fill in every optional input, so "any" and an empty date count as left out.
const leftOut = (value: unknown): boolean => value == null || value === '' || value === 'any';

export function searchEvents(args: SearchArgs): Result<TechEvent[]> {
  const { category, from, to, freeOnly } = args;
  if (!leftOut(category) && !CATEGORIES.some((known) => known === category)) {
    return fail(`category must be one of ${CATEGORIES.join(', ')}, or any.`);
  }
  if (!leftOut(from) && !isDate(from)) {
    return fail('from must be a real date written YYYY-MM-DD, or left out.');
  }
  if (!leftOut(to) && !isDate(to)) {
    return fail('to must be a real date written YYYY-MM-DD, or left out.');
  }
  const found = events.filter((event) =>
    (leftOut(category) || event.category === category)
    && (!isDate(from) || event.date >= from)
    && (!isDate(to) || event.date <= to)
    && (freeOnly !== true || event.priceNaira === 0));
  return { ok: true, value: structuredClone(found) };
}

// The event with this id, or an error that tells the model where to get valid ids.
export function getEvent(args: { id?: unknown }): Result<TechEvent> {
  const event = events.find((candidate) => candidate.id === args.id);
  if (!event) {
    return fail('No event has that id. Call search_events to get valid ids.');
  }
  return { ok: true, value: structuredClone(event) };
}

export type Reservation = { eventId: string; title: string; seats: number; seatsLeft: number };

// Takes the seats only after every check passes, so a refused reservation changes nothing.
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
