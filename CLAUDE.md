# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

YaadSaathi is a calm memory companion website for people with early-stage Alzheimer's in India and their family caregivers. It is a first-year student's hackathon entry, due 1 January 2027, 7:29 PM IST.

`PROMPT.md` is the full specification: design tokens, pages, dementia-friendly rules, safety rules and phases. Read the relevant section before changing a page. The look was redesigned on 29 December 2026: follow sections 3 to 5 of `PROMPT.md`, not the old pictures in `design/`. Phones come first.

## Commands

```
npm run dev                                         # local site
npm run lint                                        # oxlint
npm run build
npm test                                            # all tests, once
npx vitest run src/tests/answer.test.js             # one test file
npx vitest run src/tests/answer.test.js -t "medicine"   # tests matching a name
```

## Working agreement (from PROMPT.md)

- Build one phase at a time. At the end: run lint, build and tests, explain the result in simple English, suggest one commit command, then stop and wait for "next".
- Phases 1 to 4 are done. Phase 5 (Supabase) in `PROMPT.md` is replaced by `specs/001-connect-phones/`: follow its `design.md` and do `tasks.md` one task at a time. Phase 6 is the README and Vercel deployment: `README.md` and `vercel.json` are written, and the live link and real feedback still have to be added. Phase 7 (English and Hindi) is built, but a Hindi speaker still has to check `docs/hindi-review.md`. `src/lib/cloud.js` is the only file that uses `@supabase/supabase-js`.
- Do not add features, pages or libraries that are not in `PROMPT.md` without asking. Never push without asking.
- JavaScript only, plain CSS, small components. The student must be able to explain the code to judges.

## Architecture

**Data flow.** There is no global state. `src/lib/storage.js` is the only file that may use `localStorage`. It keeps one object, shaped like `src/data/demoData.js`. Each page reads it with `useSavedData()`, and `saveData({ changedPart })` merges a change into the saved object. `saveData` returns `false` if the browser could not save. Changes reach other pages because those pages load again when opened.

**Connected phones.** Mark or undo a routine only with `saveDone()`. When the phone is connected, `storage.js` also adds each change to a waiting list and fires `WAITING_EVENT`. `sync.js` sends the list through `cloud.js`, reads the online data, and `saveOnlineData()` fires `NEW_DATA_EVENT`, so open pages load again. `useSync()` in `Layout` decides when to sync. Online data must never replace unsent changes, and a language change is never sent by itself.

**Languages.** All text is in `src/i18n/en.js` and `hi.js` with the same keys. Components read it with `const { t } = useLanguage()`, then `t('callPerson', { name, relation })`. Plain functions in `src/lib/` receive `t` as their last argument. `translateDemo` shows the demo family in the chosen language at display time and leaves everything else a family typed unchanged. The lost card always shows both languages. After changing text, change both files and `docs/hindi-review.md`.

**Daily reset.** `done` is `{ date, times }`, where `times` maps routine id to `"HH:MM"`. Nothing is deleted at midnight: `getDoneTimes(done, today)` returns `{}` when the date is not today. Always read done routines through it. Today and My Day share `useDay()` for marking and undoing. `useNow()` keeps the clock fresh, so open pages change day by themselves. Routine times are saved as 24-hour `"HH:MM"` text and only formatted for display.

**Now and next.** `getDayState()` in `src/lib/routines.js` decides what comes now or next, and which medicines are over 60 minutes late. Today, My Day and the question helper all use it. A late medicine must always say to ask the family. Medicines are found by picture or by the words in `src/lib/words.js`.

**Caregiver page.** The four lists share one `ListEditor` and one `ItemForm`. What each list shows, its form fields and its error messages are described in `src/data/caregiverSections.js`; the checks are in `src/lib/validate.js`. To change a field, edit the config, not the components.

**Question helper.** `src/lib/answer.js` is a plain function with no AI. The order matters: medicine words are checked first and always give the refusal. After that, any word that is not in the known-word lists (English, or Hindi through `HINDI_WORDS`), or in a matching person's name or relation, gives "I am not sure" with a call button. Adding a word to `SMALL_WORDS` or `HINDI_WORDS` makes the helper answer more questions, so add tests for questions that must still be refused.

**Easy setup with AI.** Only on the caregiver page: `EasySetup.jsx` -> `src/lib/easySetup.js` -> `api/easy-setup.js` (a Vercel function, the only place that reads `GEMINI_API_KEY`) -> Gemini. `src/lib/draft.js` checks the reply on the server and again in the browser. The AI's words for a medicine are always thrown away and replaced by "Morning medicine" or similar. A relation is kept only if `checkRelations()` finds that the message gives it to the patient, not to the writer ("meri behen"). Nothing is saved before "Add selected", and rows are added to `loadData()`, not to the translated lists. Never log the message or the reply. `vercel.json` must keep `/api/` out of the rewrite. See `specs/002-easy-setup-ai/`.

**Phone reminders.** `src/lib/reminders.js` makes the Google Calendar link, the `.ics` file and the WhatsApp message. Calendar times have no time zone on purpose, so they follow the phone's own clock. A Google Calendar link cannot set an alert, so the setup guide asks the caregiver to check it. The app itself never sends notifications, and an "always-on mode" is deliberately not wanted.

**Contacts.** `contacts[0]` is the main contact, used by Help, the lost card and the question helper. The demo number `00000 00000` must never dial; `CallButton` shows a message instead.

**Layout.** `Layout.jsx` holds the header, `Menu` and footer, and moves focus to `<main>` after each page change. The menu is sticky, not fixed, so it never covers the end of a page. `TitleBar` shows the page name with "Read aloud" and sets the browser tab title; pages without it call `usePageTitle`. `Section` is the open-and-close card on the caregiver page. Design tokens are in `src/index.css`, everything else is in `src/App.css`.

## Rules that are easy to break

- Patient pages: at most 5 main choices, no pop-ups, quizzes, autoplay or decorative animation. The one exception is the 0.3 second fade after "I did this" (`.just-done`), which is off with `prefers-reduced-motion`. Never write "wrong", "failed" or "you forgot". "Not done yet" appears only on the caregiver page.
- Text is never smaller than 20px (16px for menu words), buttons are at least 48px tall, text contrast is at least 4.5:1, and nothing scrolls sideways at 320, 390, 768 and 1366px.
- Red (`--emergency`) is only for help and emergency, not for form errors or Delete.
- Every icon has a word beside it. Use the artwork in `public/images/`; do not redraw it.
- Never claim to diagnose, treat or improve memory. No medicine names, doses or advice. Only fake names and numbers in the code.
- Song links must pass `isWebLink` (`http`/`https` only).
- The numbers in `src/data/helplines.js` must be checked on the official websites before publishing.
- The README must not contain invented feedback, numbers or quotes.
