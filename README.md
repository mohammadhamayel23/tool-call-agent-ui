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

It also checks that output the way my Python `parse_action` does, and shows a Valid JSON or Invalid
JSON badge, plus the tool name and arguments in a small table.

It is a prototype and the first thing I built in React and TypeScript. The model is not hosted
anywhere, so the app has a mock mode that fakes the model's answers.

## What it does

- Chat box and session history, with four clickable example requests.
- Shows the tool call pretty-printed, with a Valid JSON / Invalid JSON badge and a table of the tool
  and its arguments.
- Loading state while waiting, and clear error messages. An error never clears what you typed.
- Mock mode toggle, so the demo works without a model server.
- Works on a phone-sized screen.

## Run it

You need Node 20.19 or newer (or 22.12 or newer).

```bash
npm install
npm run dev
```

Then open http://localhost:5173. `npm run build` type-checks the code and makes a production build.

## Deployment

The live demo is built and published by a GitHub Actions workflow (`.github/workflows/deploy.yml`) every time `main` changes. It runs `npm ci` and `npm run build`, then publishes the `dist` folder to GitHub Pages. The same repo is also deployed on Vercel.

## Mock mode

The mock in `src/mock.ts` uses a few keyword rules to return fake tool calls for chargeLine,
checkLineStatus and emergencyStop, and a `none` answer when the line ID or amount is missing or the
request isn't supported. It returns raw text, exactly like a real server would, so the same parser
and UI run in both modes. Typing "broken" returns a cut-off reply so you can see the Invalid JSON
state.

Mock mode is on by default when `VITE_API_URL` is empty.

## Connecting a real model

Copy `.env.example` to `.env`, set `VITE_API_URL`, and untick Mock mode. The app sends:

```
POST {VITE_API_URL}/generate
{ "prompt": "Charge 50 to line 9" }
```

and expects `{ "output": "<raw model text>" }` back. This request format is my own choice. My
notebook doesn't serve the model yet, so a small server (for example FastAPI) around the inference
code would have to match it, and it must allow CORS from the app's origin.

## Project layout

- `src/types.ts`: types for messages and tool calls.
- `src/parseToolCall.ts`: pulls the first `{...}` out of raw text, parses it and checks its shape.
- `src/api.ts`: the real request, with a clear error for each way it can fail.
- `src/mock.ts`: the fake model.
- `src/hooks/useChat.ts`: chat state (messages, loading, error, mock toggle).
- `src/components/`: ChatWindow, MessageBubble, ToolCallView, ExamplePrompts, InputBar.

## Limitations

- The model isn't served, so nothing here has been tested against the real model. Only the mock has.
- The mock is a handful of keyword rules. It is for demos, not a measure of model quality.
- The JSON check looks for a `tool` string and a `parameters` object. It does not check each tool's
  parameters the way `parse_action` in the model repo does.
- There are no automated tests yet.
- Messages are kept in memory only, so a refresh clears the history.

## What I'd do next

- Check each tool's parameters against its schema, like `parse_action` does.
- Put a small FastAPI server in front of the model and test the app against it.
- Add tests for the parser.
- Ask the user a follow-up question when the line ID or amount is missing, instead of only declining.
