# YaadSaathi - master build prompt

You are helping a first-year student build **YaadSaathi**, a calm memory companion website for people with early-stage Alzheimer's in India and the family caregivers who support them. It is a hackathon entry, due 1 January 2027, 7:29 PM IST. Judges score product sense, engineering and go-to-market equally, so a small app that works beats a big unfinished one.

## 1. How to work

- Work in this existing folder: React + Vite, **JavaScript** (not TypeScript). Look at the current files first, and keep what already works.
- Build **one phase at a time** (section 9). At the end of each phase:
  1. run `npm run lint`, `npm run build` and the tests, and fix any errors
  2. tell me in simple English what you built, which files changed and how to check it in the browser
  3. suggest one git commit command
  4. **stop and wait for me to say "next"**
- Write simple, readable code with small components. I must be able to explain it to judges.
- Do not add features, pages or libraries that are not listed here. Ask me first.
- Never run a destructive git command, and never push without asking me.
- Never put keys or secrets in the code. They go in `.env.local`, which must be ignored by git.

## 2. Tech

- React, `react-router-dom`, plain CSS. No UI or CSS library.
- Fonts: `@fontsource/laila` (500, 600, 700) for all text, in English and Hindi. Never use a weight below 500. `@fontsource/inter`, `@fontsource/noto-sans-devanagari` and `@fontsource/baloo-2` are only fallbacks.
- Tests: Vitest and React Testing Library.
- Data: `localStorage` first, through one file, `src/lib/storage.js`. Pages must never call `localStorage` directly, so Supabase can replace it in Phase 5.
- No login. This is a prototype with one demo family.

## 3. Design source

- This look replaced the first design on 29 December 2026. The pictures in `design/` show the old look, so do not follow them.
- **Design for phones first.** Laptops only need to stay tidy and usable.
- Style: pale blue background, white rounded cards, blue buttons, soft 3D-style icons and portraits. No doctors, organs, health charts, search bar or floating button.
- Artwork in `public/images/`: `forget-me-not.svg` (the symbol, a flower linked with dementia and remembering), `home-together-morning.svg`, `-afternoon`, `-evening` and `-night` (Today), `asha.svg` and `rohan.svg`. All are original drawings.
- Two real photos: `public/photos/about.webp` (two people holding hands) on Caregiver support, and `public/photos/support.webp` (chai with rusk) on About. Never use a photo as a family member. List every photo in `docs/photo-credits.md`.

## 4. Design tokens

All colours, corners and shadows are in `:root` in `src/index.css`.

- **Blue** `#1D5FA8` for buttons, links and headings, with pale blues behind icons. Main buttons go from `#1D5FA8` to `#2A6DB8`.
- **Red** `#B3261E` only for help and emergency. **Green** `#1F7A3F` only for "done".
- **Page background:** `linear-gradient(135deg, #D3E4F7, #F5F8FC 50%, #FBF3E4)`.
- **Cards:** at least 92% white, 24px corners, soft shadow. Solid white if the browser has no `backdrop-filter`.
- **Font:** Laila (500, 600, 700), for English and Hindi words. Text is at least 20px, menu words at least 16px.

## 5. On every page

- **Header:** white, with the symbol and "YaadSaathi" on the left (links to Home) and a red "Help" button on the right. Laptops hide this button because Help is in the side menu.
- **Menu:** Home, My Day, My Family, Music and Help, each with an icon and a word. It stays at the bottom on phones and tablets, and on the left on laptops. The open page has a blue pill and bold text. It must never cover content.
- **Page title** and "Read aloud" share one row.
- **Footer:** "For caregivers" and "About YaadSaathi" links, and "YaadSaathi does not diagnose or treat any illness."
- Line icons are in `src/components/Icons.jsx` and the soft 3D ones in `src/components/SoftIcons.jsx`. An icon always has a word beside or below it.

## 6. Pages

| Path | Page | What it does |
|---|---|---|
| `/` | Today | Hero with "Today is", weekday, date and part of day from the device clock, updating by itself, and a family drawing. A card with "I did this" and "Undo": a routine that started in the last 60 minutes is "Now", otherwise the next one today is "Next". If only earlier routines are left: "Some things are still on your list" and "See My Day". A medicine more than 60 minutes late shows "Please ask your family before taking this", here and on My Day. Four cards: My Day, My Family, Music and a red "I need help". |
| `/day` | My Day | Routine sorted by time. "I did this" changes the card to green with a tick, "Done at 9:05 am" (the real time) and "Undo". Everything resets on a new day. |
| `/family` | My Family | Cards with portrait or first letter, name, relation and a kind note. Also holds the question helper (Phase 3). |
| `/music` | Music | Large "Play ..." buttons that open the saved link in a new tab. If a song has no link, say "Ask your family to add this song". |
| `/help` | I need help | "Call [name] ([relation])" for the main contact, red "Call 112 (Emergency)", "I am lost", then helplines. Use `tel:` links. |
| `/lost` | Lost card | "Please help me. My name is ... I have memory problems. Please call my family." with phone number. Print and Share on WhatsApp. |
| `/caregiver` | For caregivers | "Done 1 of 3 today" from saved data, then sections that open and close: add, edit and delete for routines, family, songs and contacts. Change the person's name. "Reset demo data" with a confirmation. Phone reminders for each routine (Phase 3). Link to `/support`. |
| `/support` | Caregiver support | A photo of two people holding hands, then short, kind tips and helplines for the caregiver (Phase 3). |
| `/about` | About YaadSaathi | What it is, why it was made, how it helps, where information is saved, what it cannot do and who made it. Opened from the footer only. |

Part of day: 5-11 morning, 12-16 afternoon, 17-20 evening, otherwise night. Only the window in the family drawing changes, to match the part of day.

**Helplines:** Dementia India Alliance 8585 990 990, Tele-MANAS 14416, Elderline 14567. Keep them in one file, `src/data/helplines.js`, with a comment saying they must be checked before publishing.

**Demo data** (`src/data/demoData.js`, all fake): person "Demo Grandpa". Routines: 8:00 am Breakfast, 9:00 am Morning medicine, 5:00 pm Evening walk. Family: Asha, Daughter, "Visits every Sunday"; Rohan, Grandson, "Loves playing cricket with you". Songs: Morning bhajan, Old film songs, Soft flute music, Family wedding songs, all with no link yet. Contact: Asha (Daughter), 00000 00000.

If a contact number is the demo number 00000 00000, "Call" must not dial. Show "This is a demo number. Add a real one in For caregivers." on the page.

## 7. Dementia-friendly rules (do not break these)

- At most 5 main choices on a patient page. The caregiver page may have more.
- Short, simple, respectful sentences. Never childish.
- No quizzes, scores, countdowns, pop-ups on patient pages, carousels, autoplay or decorative animation. Respect `prefers-reduced-motion`.
- Never say "wrong", "failed" or "you forgot". Show missed items as "Not done yet", and only on the caregiver page.
- Buttons at least 48px tall, with clear gaps between them.
- Text contrast at least 4.5:1. Never use colour alone to show meaning.
- Works by keyboard with visible focus. Proper labels, headings, alt text and `lang`.
- If a list is empty, show a friendly sentence.

## 8. Safety and privacy

- Never claim to diagnose, treat, slow the disease or improve memory.
- Never give medicine names, doses or medical advice.
- Only fake names, numbers and drawn portraits in the code and demo.
- Accept only `http://` and `https://` links for songs. Never use `dangerouslySetInnerHTML`.
- The caregiver page shows: "Prototype: there is no login. Please do not enter real personal or health details."

## 9. Phases

**Phase 1 - Look and patient pages.** Fonts, tokens, header, footer, title bar, routing, storage and demo data. Then Today, My Day, My Family, Music, Help and Lost card, with a simple "Page not found" page that has a Home button.
*Done when:* every page matches sections 3 to 5, and nothing is cut off or scrolls sideways at 320, 390, 768 and 1366px.

**Phase 2 - Caregiver page.** Add, edit and delete for all four lists, person's name, summary and reset. Forms open inside the page, not in a pop-up, with clear labels and friendly error messages.
*Done when:* a change made here shows on the patient pages and is still there after refreshing.

**Phase 3 - Features that make it special.**
1. **Family question helper** on My Family: one text box and an "Ask" button, with example questions as buttons ("Who is Asha?", "What do I do today?"). Put the logic in `src/lib/answer.js` as a plain function that uses keyword matching on saved data only. No AI service and no guessing.
   - It can answer: who a family member is, today's routine, what is next, the day and date, and who to call.
   - Medicine advice questions ("How many tablets?", "Can I stop my medicine?"): "Please ask your family or your doctor."
   - Anything else: "I am not sure. Let us ask your family." with a call button.
2. **Read aloud** button on each patient page, using the browser's speech feature. Reading starts only when tapped and can be stopped. Hide the button if the browser does not support it.
3. **Share on WhatsApp** for the lost card, using `https://wa.me/?text=` with safely encoded text.
4. **Caregiver support page:** speak calmly, offer simple choices, do not quiz or argue, keep a routine, rest and ask for help. Then the helplines.
5. **Phone reminders** on the caregiver page, for each routine:
   - "Add to phone calendar" opens a Google Calendar link with the title, time, daily repeat and a link to `/day`. An `.ics` file with an alert at the routine time is offered for other calendars.
   - "Send reminder on WhatsApp", only for a routine that is not done, with a kind message and a link to `/day`.
   - A short setup guide: do this on the person's phone, check the alert sound and time, and add YaadSaathi to the home screen.
   - Say that changing a routine here does not change the calendar reminder.
   - Never say "you forgot" or "missed".
   - Tests for the calendar link, the `.ics` file and the WhatsApp message.

*Done when:* the helper answers correctly, and refuses or says "not sure" for medicine and unknown questions.

**Phase 4 - Tests and quality.** Tests for the date and part of day, new-day reset, storage, `answer.js` (including the refusals), song link checks, and one test that adds a routine and marks it done. Then check keyboard use, contrast and all four screen sizes.

**Phase 5 - Supabase (optional, ask me before starting).** Only if Phases 1 to 4 are finished and there is time.
- Use `@supabase/supabase-js` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` from `.env.local`. Add `.env.example` with empty values.
- If the values are missing or the network fails, keep working with `localStorage`.
- Write the tables, Row Level Security policies and fake demo data in `supabase/schema.sql`, and explain how I run it.
- Use only the publishable (anon) key. If you ever see a secret or `service_role` key, stop and warn me.
- With no login, anyone can read and change the demo data. Say this clearly in the README.

**Phase 6 - README and deployment.** README with: what it is, who it is for, a problem-to-feature table, screenshots, how to run and test it, privacy and safety, known limits, next steps (Hindi, login, voice notes from family) and the MIT licence. Add a `vercel.json` so refreshing a page like `/day` works, then guide me through deploying. Do not invent user feedback, numbers or quotes. Leave a marked space for my real feedback.

**Phase 7 - English and Hindi.** All text is in `src/i18n/en.js` and `src/i18n/hi.js` with the same keys, shared by one small language context. No translation library or service.
- "English | हिन्दी" switch in the footer and a language setting on the caregiver page. The choice is saved. Default is English.
- Dates use `en-IN` and `hi-IN`, and the page's `lang` changes too. Hindi uses Laila, like English, with Baloo 2 (headings) and Noto Sans Devanagari as fallbacks.
- Read aloud uses a Hindi voice, and is hidden in Hindi if there is none. The question helper understands Hindi. Reminders use the chosen language.
- The lost card always shows Hindi and English together.
- Simple, respectful Hindi with "आप" and gender-neutral sentences. A Hindi speaker checks `docs/hindi-review.md`.

## 10. Start now

Read this file, look at the project and every picture in `design/`. Then give me a short plan for **Phase 1 only**, and ask at most 3 questions if something is truly unclear. After I say "go", build Phase 1.
