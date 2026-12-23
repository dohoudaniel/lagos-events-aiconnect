# Lagos Tech Events, a demo of AI Connect

A small events page with a chat. The chat runs on the visitor's own AI account through [AI Connect](https://github.com/tensorpass/aiconnect), and it finds events and reserves seats through an MCP server written in TypeScript.

**Live demo:** https://lagos-events-aiconnect.onrender.com

It runs on a free server, so the first load can take about a minute. To chat, you need the AI Wallet extension or an OpenRouter account. The events are sample data and no real booking is made.

![The chat asks for approval before it reserves two seats](docs/approval.png)

## Try it

1. Ask "What free events are on?"
2. Ask "Reserve 2 seats at Building with AI Agents" and press Decline. Nothing is booked.
3. Ask again and press Approve. The seats are taken.
4. Ask for 2 more. The chat explains that there are not enough seats.

## The tools

| Tool | What it does | Changes data |
|---|---|---|
| `search_events` | Finds events by category, dates and price | No |
| `get_event` | Reads one event | No |
| `reserve_spot` | Takes 1 to 4 seats at an event | Yes |

## Design choices

- **The visitor approves every booking.** Tool approval is off by default in AI Connect, so the page sets `approval="ask"`. The two read tools carry `readOnlyHint` and run without a card.
- **The server checks every input.** A model writes the arguments, so each function validates them and returns an error the model can act on.
- **Only this page can call the tools from a browser.** The server refuses requests that come from another site.
- **The page tells the model today's date in Lagos,** so it can answer questions such as "this weekend".

## A bug I found while building it

I asked for the free events and the chat said there were two. There were four.

The model filled in the optional category on every call and searched one category at a time. AI Connect allows six steps by default, so it ran out before it reached every category, and it gave the partial list as the full answer.

I added an "any" category and made empty dates count as left out. The same question now takes one search and finds all four events. A test covers it.

I reported the cause to AI Connect in [issue #1146](https://github.com/tensorpass/aiconnect/issues/1146), with a script that reproduces it.



## Limits

- Seats are kept in memory, so they reset when the server restarts.
- There are no user accounts, so anyone can reserve the sample seats.

## Run it

You need Node.js 22.

```bash
npm install
npm start
```

Open http://localhost:7108.

```bash
npm test
npm run typecheck
```

## Credits

`src/server.ts` is adapted from the [web components example](https://github.com/tensorpass/aiconnect/tree/main/examples/web-components) in AI Connect (Apache-2.0). I built this with help from Claude, which set up the project and helped with the code and this README.
