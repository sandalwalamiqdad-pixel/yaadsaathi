# Tasks: Easy setup with AI

Do them in order. Tick a task only after its check passes.

## Build
- [x] **T1 Checking the reply** - `draft.js`. (R5, R8, R9) *Check: tests for wrong types, bad times, 11 rows, unknown fields, HTML text, and medicine names and doses in English and Hindi.*
- [x] **T2 The function** - `api/easy-setup.js`, `vercel.json`, `.env.example`. (R3, R9, R10, R11) *Check: tests with a fake Gemini for not POST, other website, too long, too many, too slow, no key, broken reply, and a message that tries to give orders. The key, message and reply are never logged or sent back in errors.*
- [x] **T3 Agree and write** - the card, its text in both languages, and `lib/easySetup.js`. (R1, R2, R3, R10, R12) *Check: nothing is sent before agreeing; the text stays after an error.*
- [x] **T4 Check and add** - the draft with ticks and fields. (R5, R6, R7, R8) *Check: nothing is saved before "Add selected"; only ticked rows are added; old items are exactly the same, also in Hindi.*
- [x] **T5 Mic** - `useMic.js`. (R4) *Check: no button without support; speech only fills the box, up to 600 characters.*
- [x] **T6 Documents** - `docs/hindi-review.md`, `CLAUDE.md`, `README.md`, About line if approved. (R12) *Check: both language files have the same keys.*

## Validate
- [x] `npm run lint`, `npm test` and `npm run build` pass
- [x] No key in the code, in `dist` or in the commits; `.env.local` is not committed
- [x] The card looks right at 320, 390, 768 and 1366px
- [x] `git diff --stat` shown, this branch committed and pushed, no merge
- [ ] Preview link: `/day` opens after a refresh, and `/api/easy-setup` answers from the function
- [ ] Preview link, with the key set in Vercel: one English, one Hindi and one Hinglish message
- [ ] **STOP. Merge into main only after "publish".**
