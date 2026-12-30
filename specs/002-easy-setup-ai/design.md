# Design: Easy setup with AI

Status: APPROVED

## Overview

    EasySetup.jsx -> lib/easySetup.js -> POST /api/easy-setup -> Gemini
                                              (has the key)
    Draft on the page -> edit and tick -> "Add selected" -> storage.js

The AI can only suggest text. It cannot save anything.

## AI service (Google's official docs, read on 30 December 2026)
| Choice | Reason |
|---|---|
| Model `gemini-3.5-flash-lite`, can be changed with `GEMINI_MODEL` | Stable, "Free of charge" on the free tier, supports structured (JSON) output, no shutdown date announced. Google describes it as low-latency and good for simple data extraction. Changed on 30 December: with `gemini-3.8-flash` all 4 live tries failed or took over 15 seconds |
| Interactions API, `POST https://generativelanguage.googleapis.com/v1beta/interactions` | Google's current API. The older `generateContent` is now called legacy |
| `store: false` | Otherwise Google keeps each request for 1 day on the free tier. This does not stop Google from using free-tier text to improve its products |
| `thinking_level: "low"` | Little thinking, so it is fast. It also works if `GEMINI_MODEL` is `gemini-3.8-flash`, which does not allow "minimal" |
| No extra library | `fetch` is enough |

The key goes in the `x-goog-api-key` header, never in the address.
Google does not list the free limits for this model on its limits page. They are shown in AI Studio.

## The function: `api/easy-setup.js`
1. Accept only POST, only JSON, only from our own website (`Origin` must match the host), and at most 4 KB.
2. The message must be text of 1 to 600 characters.
3. At most 5 requests in 10 minutes from one internet address.
4. Send fixed rules as the system instruction, and the message separately as data. The AI has no tools.
5. If Google is busy (a 5xx answer), try once more. Stop waiting after 15 seconds in all. The function itself may run for 20 seconds at most.
6. Check the reply (below) and send back only the clean draft.

Errors send back only a short code, like `google_503`, never Google's error text. There is no `console` line in the function.

| Code | When |
|---|---|
| 400, 403, 405, 413, 415 | Bad message, other website, not POST, too big, not JSON |
| 429 | Our limit or Google's limit |
| 502, 503, 504 | Bad reply, no key set, too slow |

**Limit of the limit:** the count is kept in the function's memory. Vercel can run several copies or restart them, so it is only basic protection. The `Origin` check can also be faked outside a browser. A stronger rule can be added later in Vercel's Firewall; the free plan allows one rate limit rule.

## Checking the reply
The AI is asked for: `routines: [{ kind, time, part, task }]` and `family: [{ name, relation_words, relation_to, relation, note }]`. `kind` is food, medicine, walk or other. `part` is the part of the day, so "morning medicine" without a clock time still gets the right words. The page language is sent too, so the draft is in that language.

| Part | Check |
|---|---|
| Lists | Must be lists. Only the first 10 of each are used. Unknown fields are dropped |
| Text | Must be text. Control characters removed, 60 characters at most, note 120 |
| `time` | Must be `HH:MM` from 00:00 to 23:59, or it becomes empty |
| Medicine | If `kind` is medicine, or `hasMedicineWord()` finds a medicine word, our code throws away the AI's words. It writes "Morning / Afternoon / Evening / Night medicine", or only "Medicine" if neither the time nor the part of the day is known |
| Name, relation, note | Emptied if it has a medicine word |
| Relation | Must be to the patient, not to the writer ("meri behen"). The AI copies the exact words it used. Our code keeps the relation only if those words are in the message, have a word like "his", "unki" or "Papa ki", and no word like "my" or "meri". Otherwise it is empty |
| Empty rows | Removed |

The server checks the reply and the browser checks it again with the same file, `src/lib/draft.js`.
Code cannot recognise every medicine name or illness. The AI is also told to leave them out, and the caregiver checks every row before adding it.

## On the page: `src/components/EasySetup.jsx`
A closed `Section` card above the Routines list, after "Connect phones", with the existing styles.

1. **Agree:** explanation and "I agree". Remembered only until the page is closed or left.
2. **Write:** text box with a counter, mic button, "Make a draft".
3. **Check:** each row has a tick box and fields. Empty required fields show "Please check".
4. **Add selected:** ticked rows need a time and task, or a name and relation. If one is missing, nothing is saved and focus goes to that field.

- Results are shown only as React text and form values, never as HTML.
- Rows are added to the newest saved lists from `loadData()`, not to the translated lists on the page. So existing items stay exactly as they are.
- `kind` chooses the picture that a routine already needs (clock, food, medicine, walk). Family starts with "First letter of the name". Both can be changed later with Edit.
- If phones are connected, added rows are shared like any other caregiver change.
- Added rows leave the draft, so they cannot be added twice. If rows remain, the page says so and offers "Close". If none remain, the empty message box comes back.
- The browser stops waiting after 25 seconds. The text stays in the box after every error.

**Mic:** the browser's own speech recognition, in Hindi or English like the page. Some browsers, such as Chrome, send the sound to their own online service, so a short note beside the button says this.

## `vercel.json`
The rewrite changes from `/(.*)` to `/((?!api/).*)`, so `/api/*` is never sent to `index.html`. Pages like `/day` work as before. I will check both on the Preview link.

## Files
New: `api/easy-setup.js`, `src/lib/draft.js`, `src/lib/easySetup.js`, `src/lib/useMic.js`, `src/components/EasySetup.jsx`, tests.
Changed: `Caregiver.jsx` (shows the card), `ItemForm.jsx` (only exports its `Field`, so the draft uses the same boxes), `en.js`, `hi.js`, `App.css` (only new classes, with existing colours and sizes), `vercel.json`, `.env.example` (names only), `docs/hindi-review.md`, `CLAUDE.md`, `README.md`, and one line on the About page.

## Setup by hand
- In Vercel, add `GEMINI_API_KEY` for **Preview** and **Production**, then deploy again. Without it the card says "Please add it by hand".
- `npm run dev` does not run the function, so the real AI is tried on the Preview link.

## Known limits
- Google's terms for the free tier say: 18 or older, no personal or sensitive information, no medical advice, and for developers "not for consumer use". That fits a demo with made-up details. Real families would need a paid plan and a new review.
- AI can misunderstand. That is why the caregiver checks everything.

- [x] **Design approved**
