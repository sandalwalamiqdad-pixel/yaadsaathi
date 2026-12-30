# YaadSaathi

**A calm memory companion for people with early-stage Alzheimer's in India, and for the family who care for them.**

*Yaad* means memory and *Saathi* means companion. Our symbol is the forget-me-not, a flower linked with dementia and remembering.

**Live site:** https://yaadsaathi.vercel.app/

> YaadSaathi is a student prototype. It does not diagnose or treat any illness.

## Who it is for

- **A person with early-stage Alzheimer's**, who may want to check what day it is, what comes next, or who someone is.
- **A family caregiver**, who sets up the routine, family, songs and contacts.

## How it helps

| Everyday problem | What YaadSaathi does |
|---|---|
| "What day is it?" | **Today** shows the weekday, date and part of day in large text. |
| "What should I do now?" | **Today** and **My Day** show the next routine, with "I did this" and "Undo". |
| "Did I already do it?" | Finished routines turn green and show the real time they were done. |
| "Who is this person?" | **My Family** shows a picture, name, relation and a kind note. |
| "I have a question." | The **question helper** answers from saved family data. If it is not sure, it says so and offers a call button. |
| "Reading is tiring." | **Read aloud** speaks the page, only when it is tapped. |
| "I want something familiar." | **Music** opens songs chosen by the family. |
| "I need help" or "I am lost." | **Help** has large call buttons, and the **Lost card** can be shown, printed or shared on WhatsApp. |
| "How is the day going?" (caregiver) | **For caregivers** shows how many routines are done today. With **Connect phones**, it also shows what was tapped on the other phone. |
| "They need a reminder." (caregiver) | Routines can be added to the phone calendar, or sent as a kind WhatsApp message. |

## Screenshots

| Today | My Day | My Family |
|---|---|---|
| ![Today page with the date, a family drawing and the next routine](docs/screenshots/today.png) | ![My Day page with one finished routine and the next one](docs/screenshots/my-day.png) | ![My Family page with the question helper answering who Asha is](docs/screenshots/my-family.png) |

| Help | Lost card | For caregivers |
|---|---|---|
| ![Help page with call buttons and helplines](docs/screenshots/help.png) | ![Lost card asking for help, with a demo phone number](docs/screenshots/lost-card.png) | ![Caregiver page with today's summary and sections to edit](docs/screenshots/caregiver.png) |

All names and phone numbers for people in the demo are fake.

## Designed for memory problems

- At most five main choices, always in the same place
- Large text, clear contrast, and a word with every icon
- No quizzes, scores, pop-ups, autoplay or decorative animation
- Kind words: the app never says "wrong", "failed" or "you forgot"
- English and Hindi, with a switch at the bottom of every page
- Works with a keyboard and has labels for screen readers

## How the question helper works

There is no AI in it. It is one plain function, `src/lib/answer.js`:

1. Questions with medicine words always get "Please ask your family or your doctor."
2. It answers only if it knows every word in the question, using saved family data.
3. Otherwise it says "I am not sure. Let us ask your family."

It understands simple questions in English and Hindi, with the same rules for both.

We chose this because a wrong guess could confuse or harm someone.

## How easy setup with AI works

It is optional and only on the caregiver page.

1. The caregiver reads what is sent to Google and agrees. Nothing is sent before that.
2. They write or speak one message in English, Hindi or Hinglish. `api/easy-setup.js` on Vercel sends it to Google's Gemini and checks every field of the reply.
3. They correct the draft and tick what to keep. Only **Add selected** saves it. Unclear details stay empty with "Please check".

To set it up, add `GEMINI_API_KEY` in Vercel under **Settings > Environment Variables** and deploy again. Never give it a `VITE_` name. `GEMINI_MODEL` is optional. The AI does not run with `npm run dev`.

## How connecting phones works

It is optional. Without it, everything works on one phone.

1. The caregiver opens **For caregivers > Connect phones** and reads what will be saved online. Nothing is sent before they agree.
2. They get a private link, and open it once on the other phone. The person with Alzheimer's never logs in or types anything.
3. "I did this" on one phone shows on the caregiver page of the other phone within about 30 seconds, when both are online and the page is open.

```
Pages -> storage.js -> localStorage   (always saved on the phone first)
             ^
          sync.js -> cloud.js -> Supabase   (only if connected)
```

- **Without internet** the app keeps working. Changes wait on the phone and are sent later. Online data never replaces a change that is still waiting.
- **The database cannot be read directly.** The website can only call five functions, and each family has a long random code. The database keeps only a hash of that code, never the code itself.
- **The code is after the `#` in the link**, so it is not sent to the web server when the link is opened. It leaves the address bar straight away.
- **The caregiver can disconnect a phone** or delete all online data at any time.

The plan is in [specs/001-connect-phones](specs/001-connect-phones): what we build, how, and the checks for each step.

## Run it on your computer

You need [Node.js](https://nodejs.org) (this was built with version 26).

```
git clone https://github.com/sandalwalamiqdad-pixel/yaadsaathi.git
cd yaadsaathi
npm install
npm run dev
```

Then open the link it shows, usually http://localhost:5173.

## Set up connecting phones (optional)

1. Make a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor > New query**, paste all of [supabase/schema.sql](supabase/schema.sql) and press **Run**.
3. Copy `.env.example` to `.env.local`. Fill in the project URL and the **publishable** key. Never use a secret or `service_role` key.
4. Stop and start `npm run dev` again.

`.env.local` is ignored by git. For a website on Vercel, add the same two names, `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY`, under **Settings > Environment Variables**, then deploy again.

## Test it

```
npm test
npm run lint
npm run build
```

The tests cover dates, saving, the daily reset, the question helper, links, phone reminders, both languages, connecting phones (offline, retry, wrong link and delete) and the main page steps. They use a pretend database, never the real one.

## Built with

React, React Router, Vite and plain CSS. Connecting phones uses Supabase (PostgreSQL). Tests use Vitest and React Testing Library. The drawings and icons are original SVG files.

## Privacy and safety

- Data stays in the browser on that device, unless the caregiver agrees to connect phones.
- After connecting, names, routines, songs, contacts and what is done are also saved online in Supabase, until someone taps **Delete online data**.
- **The private link works like a key.** Anyone who has it can see and change that family's data. Sharing it on WhatsApp also leaves it in that chat, and the browser's own history may remember it.
- If the caregiver agrees to use **Easy setup with AI**, the message is sent to Google's AI service. On the free plan, Google may use it to improve its products and people may read it. YaadSaathi does not save or log it. If they use the mic, the browser may send the sound to its own online service.
- Sharing on WhatsApp, adding to Google Calendar, opening a song or calling happens only when someone taps. Those services then receive what is shared.
- There is **no login**, so anyone using the device can see and change the data. Please use only made-up names and numbers, and do not enter real personal or health details.
- The app gives no medicine names, doses or medical advice.
- The demo phone number never dials. **112 and the helplines are real numbers.**

## Known limits

- Only English and Hindi. A Hindi speaker still has to check the Hindi text ([list](docs/hindi-review.md)).
- Words typed by the family are not translated.
- Phones share data only after they are connected.
- If two people change things at the same time, the last save wins.
- Without a login, a lost or shared link cannot be changed. The caregiver has to delete the online data and connect again.
- If every connected phone is disconnected and the link is lost, the online data can be deleted only in Supabase.
- YaadSaathi does not send alerts by itself. Alerts come from the phone's calendar, and changing a routine does not change a calendar reminder.
- AI can misunderstand a message, so the caregiver has to check the draft. The limit on AI requests is only basic protection.
- Read aloud depends on the voices in the browser. In Hindi the button is hidden if there is no Hindi voice.
- Clearing the browser's data deletes everything that was added on that phone, and disconnects it.
- It has not been tested in a medical study.

## Next steps

- More Indian languages
- Login, so that sharing between phones does not depend on a private link
- Voice notes from family

## Feedback from real people

<!-- Add only real feedback here: who tried it (no private details), what they said, and what you changed. -->
_To be added after people have tried it._

## Licence

[MIT](LICENSE)
