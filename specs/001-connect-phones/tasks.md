# Tasks: Connect phones

Do them in order. Tick a task only after its check passes.

## Build
- [x] **T1 Setup** - `@supabase/supabase-js` is already installed. Add `.env.example`, confirm `.env.local` is ignored by git, and make tests use empty keys. *Check: `git status` does not list `.env.local`; tests cannot see the real keys.*
- [x] **T2 `cloud.js`** - the five function calls, and clear results for "no internet", "wrong link" and "not set up". (R6, R9) *Check: tests with a fake client.*
- [x] **T3 Waiting list and refresh** in `storage.js` and `sync.js`. (R4, R5, R6) *Check: tests for offline, retry, undo, not replacing unsent changes, sending order, and rejected data.*
- [x] **T4 Connect phones** on the caregiver page: agree, link, Copy, WhatsApp, warning, and its text in both languages. (R1, R2) *Check: nothing is sent before agreeing; what is already done today is kept.*
- [x] **T5 `/join` page** and its text in both languages. (R3) *Check: the code leaves the address bar; a wrong link shows the kind message; no internet offers "Try again".*
- [x] **T6 Status, disconnect and delete**, and hide "Reset demo" while connected, with text in both languages. (R7, R8) *Check: patient pages show no status or error.*
- [x] **T7 English and Hindi check** - correct old text that says data stays on one device, update `docs/hindi-review.md`. (R10) *Check: both files have the same keys.*
- [x] **T8 README** - setup steps, how it works, no-login limitation, the two keys in Vercel, and old text that says data stays on one device.

## Validate
- [x] `npm run lint`, `npm run build` and all tests pass
- [x] R4: tap "I did this" in a private window; the caregiver page updates within 30 seconds
- [x] R5: add a routine as caregiver; it appears on the other window
- [x] R6: turn off the internet, tap "I did this", turn it on; it is sent
- [x] R6: remove the keys and restart; the website still works
- [x] R9: a changed link shows no data
- [x] R8: after "Delete online data", the old link stops working
- [x] R10: repeat the main flow in Hindi
- [x] Looks right at 320, 390, 768 and 1366px
- [x] No keys or secret codes in the code, console or git history

Result: all passed in two separate Chrome windows with the real database. Still to try: two real phones.   Date: 29 December 2026
