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
| "How is the day going?" (caregiver) | **For caregivers** shows how many routines are done today on that device. |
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

## Run it on your computer

You need [Node.js](https://nodejs.org) (this was built with version 26).

```
git clone https://github.com/sandalwalamiqdad-pixel/yaadsaathi.git
cd yaadsaathi
npm install
npm run dev
```

Then open the link it shows, usually http://localhost:5173.

## Test it

```
npm test
npm run lint
npm run build
```

The tests cover dates, saving, the daily reset, the question helper, links, phone reminders, both languages and the main page steps.

## Built with

React, React Router, Vite and plain CSS. Tests use Vitest and React Testing Library. The drawings and icons are original SVG files.

## Privacy and safety

- Data stays in the browser on that device. There is no account and no server database.
- Sharing on WhatsApp, adding to Google Calendar, opening a song or calling happens only when someone taps. Those services then receive what is shared.
- There is **no login**, so anyone using the device can see and change the data. Please do not enter real personal or health details.
- The app gives no medicine names, doses or medical advice.
- The demo phone number never dials. **112 and the helplines are real numbers.**

## Known limits

- Only English and Hindi. A Hindi speaker still has to check the Hindi text ([list](docs/hindi-review.md)).
- Words typed by the family are not translated.
- Each device has its own data. What is marked on one phone does not appear on another.
- YaadSaathi does not send alerts by itself. Alerts come from the phone's calendar, and changing a routine does not change a calendar reminder.
- Read aloud depends on the voices in the browser. In Hindi the button is hidden if there is no Hindi voice.
- Clearing the browser's data deletes everything that was added.
- It has not been tested in a medical study.

## Next steps

- More Indian languages
- Login, so family data can be private and shared between devices
- Voice notes from family

## Feedback from real people

<!-- Add only real feedback here: who tried it (no private details), what they said, and what you changed. -->
_To be added after people have tried it._

## Licence

[MIT](LICENSE)
