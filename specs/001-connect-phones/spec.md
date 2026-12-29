# Spec: Connect phones

Status: APPROVED

## Problem
Data is saved only on one phone. When the person with Alzheimer's taps "I did this" on his phone, his daughter cannot see it on hers. She has to call and ask.

## Goal
A caregiver can set up and check the day from their own phone. The person with Alzheimer's never logs in or types anything.

## Users
- **Caregiver:** comfortable with a smartphone and WhatsApp.
- **Person with early-stage Alzheimer's:** taps large buttons only.

## User stories
1. As a caregiver, I connect his phone once, so I do not have to handle it every day.
2. As a caregiver, I see what is done today without calling him.
3. As the person, I use the website exactly as before.

## Requirements
| ID | Requirement |
|---|---|
| R1 | "Connect phones" on the caregiver page explains that data will be stored online and that only fake details should be used. Nothing is sent before they agree. |
| R2 | After agreeing, the caregiver gets a private link with Copy and Share on WhatsApp, and a warning that anyone with the link can see and change the data. |
| R3 | Opening the link connects that phone and shows Today. If the phone has different data, it asks before replacing it. |
| R4 | "I did this" and Undo on one phone appear on the caregiver page of the other phone within 30 seconds, when both are online and the page is open. |
| R5 | Changes made by the caregiver appear on the person's phone the next time the website is opened or becomes visible. |
| R6 | Without internet, or if the online service is not available, everything still works on that phone. Unsent changes are sent later. |
| R7 | The caregiver page shows one of: "Saved online", "Saved on this phone", "Not connected". Patient pages never show technical errors. |
| R8 | The caregiver can disconnect a phone, and can delete all online data after confirming. |
| R9 | One family can never see another family's data without that family's link. |
| R10 | All new text is in English and Hindi. |

## Not included
Login, roles, photo or voice upload, push notifications, live location, medical data, and editing by several caregivers at the same time.

## Safety and privacy
- Fake details only. There is no login, so the link works like a key.
- No diagnosis, medicine doses, ID numbers or addresses are collected.
- The link's secret code is never shown in logs or error messages.

## Success
In the demo: tap "I did this" on one device and see it on the other within 30 seconds.

## Questions for review
1. If two people edit at the same time, the last save wins. Is that fine for the prototype? *(Suggested: yes)*yes
2. Should the footer language switch change only that phone? *(Suggested: yes. The caregiver's language setting is the starting language for a newly connected phone.)* yes

## Added after checking the real code (approved)
- The time shown for "I did this" is when it was tapped, not when it reached the server.
- "Reset demo" is hidden while phones are connected, with a note to disconnect first.

- [x] **Spec approved**
