# Spec: Easy setup with AI

Status: APPROVED

## Problem
Adding routines and family one form at a time is slow. A tired caregiver may give up before the website is useful.

## Goal
The caregiver writes one message. AI turns it into a draft. The caregiver checks it and adds what is right.

Example: "Papa subah 8 baje nashta karte hain, shaam ko walk. Asha unki beti hai."
Draft: Breakfast 08:00, Walk (time empty, "Please check"), Asha - Daughter.

## Users
Only the caregiver. The person with Alzheimer's never sees this feature.

## Requirements
| ID | Requirement |
|---|---|
| R1 | A new "Easy setup with AI" card, on the caregiver page only. |
| R2 | Before the text box appears, it explains: the text is sent to Google's AI service, Google may use it to improve its products and people there may read it, and only made-up details should be used. Nothing is sent before the caregiver agrees. |
| R3 | The message can be English, Hindi or Hinglish, up to 600 characters. |
| R4 | A mic button appears only where the browser supports speech. The words go into the text box and are never sent to the AI by themselves. |
| R5 | The draft has routines (time, task) and family (name, relation, short note): at most 10 of each. |
| R6 | Every field can be edited. Every row starts unticked. Nothing is saved before "Add selected". |
| R7 | Existing routines and family are never changed or removed. New ones are only added. |
| R8 | Missing or unclear details stay empty with "Please check". They are never guessed: "at 8" without morning or evening has no time. A relation is only the relation to the patient: "meri behen Asha" has no relation. |
| R9 | Medicine names, doses and health details are left out. A medicine is only "Morning medicine", "Evening medicine" and so on. No medical advice. |
| R10 | If the AI fails, is too slow or the limit is reached, the text stays and the page says "Please add it by hand". |
| R11 | The secret key stays on the server. The message and the reply are never logged. |
| R12 | All new text is in English and Hindi. |

## Not included
Changing or deleting by AI, songs, contacts and phone numbers, a chat, photos, saving the message, and AI on patient pages. The question helper stays without AI.

## Success
On the Preview link, one Hinglish message becomes a draft, and only the ticked rows appear on My Day and My Family.

## Questions for review
1. Ask to agree again each time the caregiver page is opened? Then nothing new is saved on the phone. *(Suggested: yes)* yes
2. The README says data stays in the browser unless phones are connected. That would no longer be fully true. May I add one line about AI to the README and one to the About page? *(Suggested: yes)* yes

- [x] **Spec approved**
