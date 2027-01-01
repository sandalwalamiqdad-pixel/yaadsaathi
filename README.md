<div align="center">

<img src="docs/readme/banner.svg" alt="YaadSaathi, your calm memory companion. An older man sits with his daughter as petals float past." width="100%">

**A calm memory companion for people with early-stage Alzheimer's in India, and for the family who care for them.**

[![Live now](https://img.shields.io/badge/LIVE%20NOW-1F63B0?style=for-the-badge&logo=vercel&logoColor=white)](https://yaadsaathi.vercel.app)
[![Watch the demo](https://img.shields.io/badge/WATCH%20THE%20DEMO-C4302B?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/JwPSYiU6B7Q)

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-1C7A4B)](LICENSE)
![Tests: 326 passing](https://img.shields.io/badge/tests-326%20passing-1C7A4B)
![Languages: English and Hindi](https://img.shields.io/badge/languages-English%20%7C%20Hindi-B5500B)
![Login: not needed](https://img.shields.io/badge/login-not%20needed-6A45B0)
[![Last commit](https://img.shields.io/github/last-commit/sandalwalamiqdad-pixel/yaadsaathi?color=A3336B)](https://github.com/sandalwalamiqdad-pixel/yaadsaathi/commits/main)

</div>

## 📌 Overview

*Yaad* means memory and *Saathi* means companion. YaadSaathi helps a person with early-stage Alzheimer's see what day it is, what comes next and who their family is, on one calm website. The family sets it up, and the person never has to log in or type.

> [!NOTE]
> YaadSaathi is a student prototype, made for the IRYS Prove & Build hackathon. It does not diagnose or treat any illness. Please use only made-up details.

<div align="center"><img src="docs/readme/tour.gif" alt="A tour of the app: the day, I did this, who is Asha, Hindi, and the AI draft" width="100%"></div>

## 🌟 Key Features

- 🌞 **Know the Day:** the day, date and part of day in large words
- ✅ **"I Did This":** one big button, which turns green and shows the time
- 👨‍👩‍👧 **My Family:** a picture, name, relation and a kind note for each person
- 💬 **Question Helper:** answers "Who is Asha?" from what the family saved, and never answers medicine questions
- ✨ **Easy Setup with AI:** one message becomes a draft of the routine and family
- 📱 **Connect Phones:** a caregiver can see on their own phone what is done
- ⏰ **Reminders:** through the phone's calendar or a kind WhatsApp message
- 🆘 **Help and Lost Card:** large call buttons, and a card that asks for help in English and Hindi
- 🔊 **Read Aloud:** speaks the page when it is tapped
- 🎵 **Music:** opens songs that the family chose
- 🌏 **English and Hindi:** change with one tap

## ✨ Using Google Gemini, Safely

Caregivers often have little time to set up an app. With YaadSaathi, they write or speak one message in English, Hindi or Hinglish, and Google Gemini prepares the setup for them to check.

<div align="center"><img src="docs/readme/ai-flow.svg" alt="The family writes one message, Gemini makes a draft with unclear details left empty, and the family fills them in and saves" width="100%"></div>

### 🧠 AI Writes, a Person Decides

Nothing from the AI is saved until the caregiver checks it and taps **Add selected**. The person with Alzheimer's never sees the AI.

### 🔍 Made Not to Guess

If the time or relation is not clear, it stays empty with "Please check". "My sister Asha" may be the patient's daughter, so the caregiver fills that in.

### 💊 Careful With Medicine

Medicine names and doses are removed from every draft. The app only says "Morning medicine".

### 🔐 Private Key, Clear Consent

The AI key stays on the server. Nothing is sent to Google before the caregiver reads what is shared and agrees.

## 🖼️ Snippets

![Home page with the day, the date and what to do now](docs/screenshots/wide-today.png)
*Home: the day, and what to do now*

![My Day with breakfast done and morning medicine next](docs/screenshots/wide-my-day.png)
*My Day: what is done, and what comes next*

![My Family with the question helper answering who Asha is](docs/screenshots/wide-my-family.png)
*My Family: who everyone is, with the question helper*

![Caregiver page with today's progress and easy setup with AI](docs/screenshots/wide-caregiver.png)
*For caregivers: today's progress, and Easy setup with AI*

| Music | Lost card | AI draft |
|:---:|:---:|:---:|
| ![Music page with four songs](docs/screenshots/music.png) | ![Lost card asking for help in English and Hindi](docs/screenshots/lost-card.png) | ![A sample AI draft with empty details to check](docs/screenshots/easy-setup.png) |

*All names and phone numbers are fake. The AI pictures show a sample draft.*

## 🛠️ Tech Stack

### Frontend
| ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) | ![React Router](https://img.shields.io/badge/React%20Router-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white) | ![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white) | ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) | ![CSS](https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css&logoColor=white) |
|:---:|:---:|:---:|:---:|:---:|

### Backend and Database
| ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white) | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white) | ![Vercel Functions](https://img.shields.io/badge/Vercel%20Functions-000000?style=for-the-badge&logo=vercel&logoColor=white) |
|:---:|:---:|:---:|

### API Used
| ![Google Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white) |
|:---:|

### Testing
| ![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white) | ![Testing Library](https://img.shields.io/badge/Testing%20Library-E33332?style=for-the-badge&logo=testinglibrary&logoColor=white) | ![Oxlint](https://img.shields.io/badge/Oxlint-2A6DB8?style=for-the-badge) |
|:---:|:---:|:---:|

### Tools and Deployment
| ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white) | ![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white) | ![Claude](https://img.shields.io/badge/Claude-D97757?style=for-the-badge&logo=claude&logoColor=white) |
|:---:|:---:|:---:|

**Built with the help of AI coding tools, including Claude.** I chose the problem and the features, reviewed the plans and tested the site. The plans are in [specs](specs), and the photos are listed in [photo credits](docs/photo-credits.md).

## 🏗️ Architecture of YaadSaathi

![Architecture: the frontend saves on the phone first, uses Supabase only if phones are connected, and calls Google Gemini through a Vercel function only after the caregiver agrees](docs/readme/architecture.svg)

<details>
<summary><b>How connecting phones works</b></summary>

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

</details>

<details>
<summary><b>How the question helper works, without AI</b></summary>

There is no AI in it. It is one plain function, `src/lib/answer.js`:

1. Questions with medicine words always get "Please ask your family or your doctor."
2. It answers only if it knows every word in the question, using saved family data.
3. Otherwise it says "I am not sure. Let us ask your family."

It understands simple questions in English and Hindi, with the same rules for both.

We chose this because a wrong guess could confuse or harm someone.

</details>

## 🚀 Getting Started

You need [Node.js](https://nodejs.org) (this was built with version 26).

```
git clone https://github.com/sandalwalamiqdad-pixel/yaadsaathi.git
cd yaadsaathi
npm install
npm run dev
```

Then open the link it shows, usually http://localhost:5173.

The main site works without any keys. These two parts are optional.

<details>
<summary><strong>Set up connecting phones (Supabase)</strong></summary>

1. Make a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor > New query**, paste all of [supabase/schema.sql](supabase/schema.sql) and press **Run**.
3. Copy `.env.example` to `.env.local`. Fill in the project URL and the **publishable** key. Never use a secret or `service_role` key.
4. Stop and start `npm run dev` again.

`.env.local` is ignored by git. For a website on Vercel, add the same two names, `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY`, under **Settings > Environment Variables**, then deploy again.

</details>

<details>
<summary><strong>Set up easy setup with AI (Gemini)</strong></summary>

1. Get a key from [Google AI Studio](https://aistudio.google.com/apikey).
2. In Vercel, open **Settings > Environment Variables**, add it as `GEMINI_API_KEY` and deploy again.

Never give the key a `VITE_` name, because that would make it public. `GEMINI_MODEL` is optional. The AI does not run with `npm run dev`.

</details>

**Run the checks:** `npm test`, `npm run lint` and `npm run build`. The tests use a pretend database and a pretend AI reply, never the real ones.

## 💙 Designed for Memory Problems

- At most five main choices, always in the same place
- Large text, clear contrast, and a word with every icon
- No quizzes, scores, pop-ups or autoplay in the app, and almost no movement: only a soft fade to green after "I did this"
- Kind words: the app never says "wrong", "failed" or "you forgot"

## 🔒 Privacy and Safety

- Data stays in the browser on that device, unless the caregiver agrees to connect phones.
- After connecting, names, routines, songs, contacts and what is done are also saved online in Supabase, until someone taps **Delete online data**.
- **The private link works like a key.** Anyone who has it can see and change that family's data. Sharing it on WhatsApp also leaves it in that chat, and the browser's own history may remember it.
- If the caregiver agrees to use **Easy setup with AI**, the message is sent to Google's AI service. On the free plan, Google may use it to improve its products and people may read it. YaadSaathi does not save or log it. If they use the mic, the browser may send the sound to its own online service.
- Sharing on WhatsApp, adding to Google Calendar, opening a song or calling happens only when someone taps. Those services then receive what is shared.
- There is **no login**, so anyone using the device can see and change the data. Please use only made-up names and numbers, and do not enter real personal or health details.
- The app gives no medicine names, doses or medical advice.
- The demo phone number never dials. **112 and the helplines are real numbers.**

<details>
<summary><b>Known limits</b></summary>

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

</details>

## 🌱 How We Plan to Reach Families

This is a plan. It has not happened yet.

1. **First:** ask 5 to 10 families we know to try it, using made-up details.
2. **Next:** show it to caregiver groups and senior centres, and learn what they need.
3. **Later:** ask memory clinics and dementia organisations for advice before any wider use.

**How we will know it helps:** can a person find what to do next, and a family member's name, without being told how?

**Coming next:** a full Hindi check, more Indian languages, a login for families, and voice notes.

## 💬 Feedback From Real People

3 to 4 people (family and friends) tried YaadSaathi.

- **What one person told us:** the font size and font family were not clear.
- **What we changed:** we now use the Laila font for all the text.

## 📄 Licence

[MIT](LICENSE)

<div align="center"><img src="docs/readme/footer.svg" alt="Made with care for families in India" width="100%"></div>
