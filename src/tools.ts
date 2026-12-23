// The three tools as the model sees them, and the step from a tool call to the functions in events.ts.

import type { CallToolResult, Tool } from '@modelcontextprotocol/sdk/types.js';
import { CATEGORIES } from './data.js';
import { getEvent, reserveSpot, searchEvents, type Result } from './events.js';

export const TOOLS: Tool[] = [
  {
    name: 'search_events',
    description:
      'Find tech events in Lagos by category, date range and price. Use it when the visitor asks what is on, '
      + 'or when you need an event id for another tool. Dates are YYYY-MM-DD. With no arguments it lists every event.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['any', ...CATEGORIES],
          description: 'The kind of event. Use any unless the visitor named one, so one search covers every category.',
        },
        from: { type: 'string', description: 'The earliest date to include, as YYYY-MM-DD. Leave it out for no start date.' },
        to: { type: 'string', description: 'The latest date to include, as YYYY-MM-DD. Leave it out for no end date.' },
        freeOnly: { type: 'boolean', description: 'true lists only free events. Leave it out for any price.' },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'get_event',
    description:
      'Get the current details of one event: title, category, date (YYYY-MM-DD), area, price in naira and seats left. '
      + 'Use it when the visitor asks about a specific event and you have its id from search_events.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'The event id from search_events, such as evt-01.' },
      },
      required: ['id'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'reserve_spot',
    description:
      'Reserve 1 to 4 seats at one event. Use it only when the visitor has clearly asked to book and has said which '
      + 'event and how many seats. Each call takes more seats, so do not repeat a call that succeeded.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'The event id from search_events, such as evt-01.' },
        seats: { type: 'integer', minimum: 1, maximum: 4, description: 'How many seats to reserve, from 1 to 4.' },
      },
      required: ['id', 'seats'],
    },
    // No readOnlyHint: this one changes the seats, so a client should not treat it as a harmless read.
    annotations: { readOnlyHint: false },
  },
];

function toToolResult(result: Result<unknown>): CallToolResult {
  if (!result.ok) {
    return { isError: true, content: [{ type: 'text', text: result.error }] };
  }
  return { content: [{ type: 'text', text: JSON.stringify(result.value) }] };
}

export function callTool(name: string, args: Record<string, unknown>): CallToolResult {
  switch (name) {
    case 'search_events':
      return toToolResult(searchEvents(args));
    case 'get_event':
      return toToolResult(getEvent(args));
    case 'reserve_spot':
      return toToolResult(reserveSpot(args));
    default:
      return toToolResult({ ok: false, error: `Unknown tool: ${name}.` });
  }
}
