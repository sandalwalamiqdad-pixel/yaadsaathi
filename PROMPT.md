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
- Fonts: `@fontsource/baloo-2` (700, 800) and `@fontsource/inter` (400, 600).
- Tests: Vitest and React Testing Library.
- Data: `localStorage` first, through one file, `src/lib/storage.js`. Pages must never call `localStorage` directly, so Supabase can replace it in Phase 5.
- No login. This is a prototype with one demo family.

## 3. Design source

- Pictures of the screens are in `design/`. **Open and look at them before building each page.** They are the main reference.
- `design/laptop-7-caregiver.png` and `design/mobile-6-lost-card.png` show an older flat background. Use the gradient background from section 4 on every page.
- There is no picture for some laptop pages. Build those from the mobile picture and the rules below.
- Figma file, only if you can open it: https://www.figma.com/design/BDwoVskWbrSyS3UwSko29k/Untitled?node-id=8-2 . Do not depend on it: the free plan has a small usage limit.
- Artwork is in `public/images/`: `marigold.svg`, `toran-tile.svg`, `sun.svg`, `hills.svg`, `asha.svg`, `rohan.svg`. Use these files. Do not redraw them.

## 4. Design tokens

Put these in `:root` in `src/index.css`:

```css
--text: #1B2A3A;            --text-muted: #4A5868;
--primary: #1D5FA8;         --primary-soft: #E4EEF9;
--family: #0F6E5C;          --music: #6A4196;
--emergency: #B3261E;       /* only for help and emergency */
--success: #1F7A3F;         --success-bg: #E9F6EE;
--marigold: #F5A524;        --marigold-soft: #FFF0D2;
--card: #FFFFFF;            --border: #7C8896;
--radius-card: 20px;        --radius-control: 16px;
--shadow: 0 2px 10px rgba(27, 42, 58, 0.12);
```

- **Page background:** `linear-gradient(#FFFDF8, #FCEBCB)`, at least full screen height, not repeating.
- **Page title bar gradients** (left to right): Day and Caregiver `#D6E6F8 -> #F3F8FE`, Family `#CDEBE3 -> #F0FAF7`, Music `#E4D6F3 -> #F8F3FD`, Help `#FAD9D5 -> #FEF3F2`.
- Header, buttons and cards are always **solid** colours, so it is clear what can be tapped.
- **Baloo 2** for the brand, weekday, page titles (34px), section titles (26px), home tiles, times and song names (28px). **Inter** for everything else: body 22px, small text 18px and never smaller.
- Weekday: 56px on mobile, 80px on laptop. Date: 32px and 40px.

Home screen hero:

```css
.hero {
  border-radius: var(--radius-card);
  padding: 58px 12px 110px;
  text-align: center;
  background:
    url(/images/toran-tile.svg) top left / 100px 40px round no-repeat,
    url(/images/hills.svg) bottom / 100% 80px no-repeat,
    url(/images/sun.svg) center bottom 18px / 160px 80px no-repeat,
    linear-gradient(#FFF6E3, #FFDFA3);
}
```

## 5. On every page

- **Header:** solid blue, marigold logo and "YaadSaathi" on the left (links to Home), white "Help" button with a phone icon on the right.
- **Home button** (white with blue outline) at the top of every page except Today.
- **Page title bar:** pale gradient, round coloured icon and coloured title. It must **not** look like a button.
- **Footer:** "For caregivers" link and "YaadSaathi does not diagnose or treat any illness."
- Simple line icons as inline SVG in one file, `src/components/Icons.jsx`. An icon always has a word beside it.

## 6. Pages

| Path | Page | What it does |
|---|---|---|
| `/` | Today | Hero with "Today is", weekday, date and part of day from the device clock, updating by itself. Four tiles: My Day (blue), My Family (green), Music (purple), I need help (red). |
| `/day` | My Day | Routine sorted by time. "I did this" changes the card to green with a tick, "Done at 9:05 am" (the real time) and "Undo". Everything resets on a new day. |
| `/family` | My Family | Cards with portrait or first letter, name, relation and a kind note. Also holds the question helper (Phase 3). |
| `/music` | Music | Large "Play ..." buttons that open the saved link in a new tab. If a song has no link, say "Ask your family to add this song". |
| `/help` | I need help | "Call [name] ([relation])" for the main contact, red "Call 112 (Emergency)", "I am lost", then helplines. Use `tel:` links. |
| `/lost` | Lost card | "Please help me. My name is ... I have memory problems. Please call my family." with phone number. Print and Share on WhatsApp. |
| `/caregiver` | For caregivers | Today's summary (done and not done), then add, edit and delete for routines, family, songs and contacts. Change the person's name. "Reset demo data" with a confirmation. Phone reminders for each routine (Phase 3). Link to `/support`. |
| `/support` | Caregiver support | Short, kind tips and helplines for the caregiver (Phase 3). |

Part of day: 5-11 morning, 12-16 afternoon, 17-20 evening, otherwise night. The sunrise picture stays the same all day.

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
*Done when:* every page matches `design/`, and nothing is cut off or scrolls sideways at 320, 390, 768 and 1366px.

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

## 10. Start now

Read this file, look at the project and every picture in `design/`. Then give me a short plan for **Phase 1 only**, and ask at most 3 questions if something is truly unclear. After I say "go", build Phase 1.
