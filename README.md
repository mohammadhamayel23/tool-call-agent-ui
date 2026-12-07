# tool-call-agent-ui: a chat interface for a tool-calling LLM

**Live demo:** https://mohammadhamayel23.github.io/tool-call-agent-ui/ (mock mode, no model behind it)

![The chat showing a declined request and an invalid reply](docs/screenshot.png)

This is a small React + TypeScript web app for my fine-tuned tool-calling model,
[tool-call-agent](https://github.com/mohammadhamayel23/tool-call-agent), which I started during an
internship at Orange Jordan. You type a plain request like "Charge 50 to line 9", and the app shows
the JSON tool call the model produced:

```json
{"tool": "chargeLine", "parameters": {"lineId": "9", "amount": 50.0}}
```

It checks that output the way my Python `parse_action` does, and shows a Valid JSON or Invalid JSON
badge, plus the tool name and arguments in a small table.

It is a prototype and the first thing I built in React and TypeScript. The model is not hosted
anywhere, so the app has a mock mode that fakes the model's answers.

## How it works

```mermaid
flowchart LR
  A[InputBar] --> B[useChat.send]
  B --> C{Mock mode?}
  C -- on --> D[mock.ts]
  C -- off --> E[api.ts: POST /generate]
  D --> F[Raw model text]
  E --> F
  F --> G[parseToolCall]
  G --> H[ToolCallView: badge, JSON, table]
```

Both sources return the model's raw text, so the same parser and the same screen run in both modes.
`parseToolCall` looks for the first `{...}` in the text, runs `JSON.parse`, and checks that the result
has a `tool` string and a `parameters` object. Anything else is shown as Invalid JSON with the reason.

## What it does

- Chat box and session history, with four clickable example requests.
- Shows the tool call pretty-printed, with a Valid JSON / Invalid JSON badge and a table of the tool
  and its arguments.
- Loading state (a thin line under the header), an empty state, an error state with a Try again
  button, and an offline notice. An error never clears what you typed.
- Mock mode toggle, so the demo works without a model server.
- Works on a phone-sized screen.

## Run it

You need Node 20.19 or newer (or 22.12 or newer).

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server. |
| `npm run build` | Type-checks with `tsc`, then makes a production build in `dist`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | Runs ESLint. |
| `npm test` | Runs the Vitest tests once. |
| `npm run check` | Lint, tests and build in one go. I run this after every change. |

## Mock mode

The mock in `src/mock.ts` uses a few keyword rules to return fake tool calls. It is on by default
when `VITE_API_URL` is empty.

| Type | You get |
| --- | --- |
| `Charge 50 to line 9` | `chargeLine` with `lineId` 9 and `amount` 50 |
| `What's the status of line 34?` | `checkLineStatus` with `lineId` 34 |
| `Emergency stop line 112` | `emergencyStop` with `lineId` 112 |
| `Check the status of my line` | `none` with reason `missing_line_id` |
| `Charge line 9` | `none` with reason `missing_amount` |
| `hello` | `none` with reason `unsupported_request` |
| `broken` | A cut-off reply, so you can see the Invalid JSON state |

## Connecting a real model

Copy `.env.example` to `.env`, set `VITE_API_URL`, and untick Mock mode. The app sends:

```
POST {VITE_API_URL}/generate
Content-Type: application/json

{ "prompt": "Charge 50 to line 9" }
```

and expects this back:

```json
{ "output": "{\"tool\": \"chargeLine\", \"parameters\": {\"lineId\": \"9\", \"amount\": 50.0}}" }
```

`output` is the raw text the model wrote. The app does the parsing and validation, like `parse_action`
does in the model repo.

This request format is my own choice. My notebook doesn't serve the model yet, so a small server (for
example FastAPI) around the inference code would have to match it. It must also allow CORS from the
app's origin. Each failure (no URL, server down or blocked by CORS, a 30 second timeout, an HTTP error,
a reply in the wrong shape) gets its own message with the next step.

## Design

The look is calm and monochrome: soft rounded corners, 1px borders, no heavy shadows, and near-black
as the only accent (your message, the Mock mode switch and the loading line). Green and red appear
only to mean valid or error. The send button is a bare enter arrow inside the input that shows a soft
background on hover.

- All colours, sizes and spacing are CSS variables in `src/theme.css`. `src/App.css` uses only those.
- All user-facing text is in `src/strings.ts`, so wording changes happen in one file.
- IDs and amounts use tabular numbers so columns line up.
- The send arrow is never disabled. An empty request shows a message instead. It has an
  `aria-label`, since it has no visible text.
- The chat is an `aria-live` log, errors use `role="alert"`, the focus ring is always visible, and the
  loading line stops animating when the system asks for reduced motion.

## Tests

`npm test` runs Vitest on the two pieces of logic that decide what the screen shows:

- `src/parseToolCall.test.ts`: valid calls, JSON with text around it, cut-off output, broken syntax and
  wrong shapes.
- `src/mock.test.ts`: each mock rule, plus a check that every example button gives a valid result.

There are no component tests yet.

## Deployment

The live demo is built and published by a GitHub Actions workflow
(`.github/workflows/deploy.yml`) every time `main` changes. It runs `npm ci` and `npm run build`, then
publishes the `dist` folder to GitHub Pages. A second workflow (`.github/workflows/ci.yml`) runs
`npm run check` on every pull request. The same repo is also deployed on Vercel.

## Project layout

- `src/types.ts`: types for messages and tool calls.
- `src/parseToolCall.ts`: pulls the first `{...}` out of raw text, parses it and checks its shape.
- `src/api.ts`: the real request, with a clear error for each way it can fail.
- `src/mock.ts`: the fake model.
- `src/strings.ts` and `src/theme.css`: all text, and all colours and sizes.
- `src/hooks/useChat.ts`: chat state (messages, loading, error, mock toggle).
- `src/hooks/useOnline.ts`: whether the browser has a network connection.
- `src/components/`: ChatWindow, MessageBubble, ToolCallView, ExamplePrompts, InputBar, LoadingBar,
  ErrorNotice.

## Limitations

- The model isn't served, so nothing here has been tested against the real model. Only the mock has.
- The mock is a handful of keyword rules. It is for demos, not a measure of model quality.
- The JSON check looks for a `tool` string and a `parameters` object. It does not check each tool's
  parameters the way `parse_action` in the model repo does.
- If the model writes an array of calls, the parser reads only the first object in it.
- Tests cover the parser and the mock, not the components.
- Messages are kept in memory only, so a refresh clears the history.

## What I'd do next

- Check each tool's parameters against its schema, like `parse_action` does.
- Put a small FastAPI server in front of the model and test the app against it.
- Add component tests with Testing Library.
- Ask the user a follow-up question when the line ID or amount is missing, instead of only declining.

## License

MIT. See `LICENSE`.
