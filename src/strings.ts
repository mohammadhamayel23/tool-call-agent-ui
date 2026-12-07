// Every piece of text the user can see lives here, so wording can be changed in one place.

export const strings = {
  appTitle: "Tool-call agent",
  appSubtitle: "Plain English in, JSON tool call out",
  mockMode: "Mock mode",
  offlineNotice: "You're offline. Reconnect or turn on mock mode.",

  chatLabel: "Conversation",
  emptyChat: "Pick an example or type a request.",
  loadingLabel: "Waiting for the agent",

  examplesLabel: "Example requests",
  // The last example has no line ID, so the agent should decline it.
  examples: [
    "Charge 50 to line 9",
    "What's the status of line 34?",
    "Emergency stop line 112",
    "Check the status of my line",
  ],

  inputLabel: "Your request",
  inputPlaceholder: "Charge 50 to line 9",
  send: "Send",
  sending: "Sending…",
  retry: "Try again",

  validJson: "Valid JSON",
  invalidJson: "Invalid JSON",
  toolRow: "tool",
  declinedNote: "The agent declined this request instead of guessing.",

  // Why a piece of model output was rejected (shown under the Invalid JSON badge).
  parse: {
    noObject: "No complete JSON object found in the output.",
    syntax: (detail: string) => `Couldn't parse the JSON: ${detail}`,
    wrongShape: 'The JSON needs a "tool" string and a "parameters" object.',
  },

  // Problems with a request. Each one says what to do next.
  errors: {
    emptyInput: "Enter a request to send.",
    offline: "You're offline. Reconnect or turn on mock mode, then try again.",
    noApiUrl: "No API URL is set. Add VITE_API_URL to your .env file or turn on mock mode.",
    timeout: "The agent took too long to answer. Try again.",
    unreachable: (url: string) =>
      `Couldn't reach the agent at ${url}. Check that the server is running and allows this site, then try again.`,
    http: (status: number) => `The agent returned an error (HTTP ${status}). Try again.`,
    badBody: "The agent's reply wasn't valid JSON. Try again.",
    missingOutput: 'The agent\'s reply has no "output" text. Check the server response format.',
    unknown: "Something went wrong. Try again.",
  },
} as const;
