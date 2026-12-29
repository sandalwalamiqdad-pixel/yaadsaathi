# Design: Connect phones

Status: APPROVED - updated after checking it against the real code

## Overview

    Pages -> storage.js -> localStorage      (always, first copy)
                 ^
              sync.js -> cloud.js -> Supabase functions -> PostgreSQL   (only if connected)

- Pages keep using `storage.js` only. They do not know about Supabase.
- `storage.js` keeps the data and the waiting list. `sync.js` sends the waiting list and reads new data.
- They talk through two browser events: "something is waiting" (then `sync.js` sends) and "new data arrived" (then open pages load again).
- `cloud.js` is the only file that talks to Supabase. Supabase's own login storage and link reading are turned off there, so only `storage.js` uses `localStorage`.

## Database
Defined in `supabase/schema.sql`. Tables cannot be opened from the website. It can only call:

| Function | Used for |
|---|---|
| `create_family(p_data)` | Start sharing. Returns the secret code once. |
| `get_family(p_code, p_day)` | Read data and what is done that day |
| `save_family(p_code, p_data)` | Save caregiver changes |
| `set_done(p_code, p_routine_id, p_day, p_done, p_done_at)` | "I did this" and Undo. `p_done_at` is when it was tapped |
| `delete_family(p_code)` | Delete everything online |

`p_data` holds: `personName`, language, routines, family, songs, contacts. Each routine needs a stable text `id`. "Done" is stored separately, so a caregiver's save never removes it.

Online, "done" is a list of full times. `sync.js` turns it into our own shape, `{ date, times: { id: "HH:MM" } }`.

## Saved on each device
| Item | Purpose |
|---|---|
| Family data and done times | Works offline |
| Secret code | Connects to the family |
| Waiting list | Changes not sent yet |

## Main flows
**Connect:** agree -> `create_family` -> save code -> send what is already done today -> show `/join#CODE`.

**Join:** read the code after `#` -> remove it from the address bar straight away -> `get_family` -> ask if data would be replaced -> save -> open Today. The part after `#` is not sent to the web server. It asks only if the data on this phone was changed from the demo. Without internet it keeps the code in memory and offers "Try again".

**I did this:** one storage function marks or undoes one routine -> save on the phone -> screen changes at once -> `set_done` with the phone's local date and the time of the tap -> if it fails, add to the waiting list.

**Refresh:** when the page opens, becomes visible or comes back online, and every 25 seconds on the caregiver page while visible (R4 allows 30, and sending takes a moment). Send the waiting list first, then read. Never replace unsent local changes with older online data. Pages that are open show the new data without being reopened.

**Language:** the switch changes only that phone and sends nothing. The language goes along with the next caregiver save. A phone uses the online language only when it joins.

**Status:** "Saved online" means the last sync worked and nothing is waiting. It is the small text on the "Connect phones" card, only on the caregiver page.

**Disconnect:** ask -> forget the code and the waiting list on this phone. The online data and other phones stay as they are.

**Delete online data:** ask -> `delete_family` -> forget the code. Without internet nothing is deleted and the caregiver is told to try again. Other phones notice at their next sync, keep their own data and show "Not connected".

**Reset demo:** hidden while connected, with a note to disconnect first.

## Waiting list rules
- Keep only the newest action for each routine and day, and only the newest caregiver save.
- Send the caregiver save first, so a new routine exists before it is marked as done.
- Keep an item if there is no internet or the service fails. Remove it if the answer is `routine_not_found` or `invalid_day`.
- If the answer is `data_too_large` or `invalid_data`, stop syncing until the next caregiver save. Keep the data and the waiting list on the phone.
- If anything changes on the phone while syncing, do not use the online answer. Sync again instead.
- Online data with missing or broken parts is cleaned first, so it can never break a patient page.

## Errors
| Situation | What happens |
|---|---|
| Connected, but no keys, no internet, paused project or rejected data | Work locally, show "Saved on this phone" to the caregiver |
| Never connected (with or without keys) | Work locally, show "Not connected" to the caregiver |
| Join link opened without internet | "Please check the internet and try again." with a button |
| Wrong or deleted link | "This link does not work. Please ask your family for a new one." |
| `family_not_found` while connected | Stop syncing, keep local data, show "Not connected" |

## Files
New: `src/lib/cloud.js`, `src/lib/sync.js`, `src/lib/useSync.js`, `src/lib/useSavedData.js`, `src/pages/Join.jsx`, `src/components/ConnectPhones.jsx`, tests, `.env.example`.
Changed: `storage.js`, `useDay.js`, `LanguageProvider.jsx`, `Caregiver.jsx`, the pages that show family data, `App.jsx`, `en.js`, `hi.js`, `vite.config.js` (tests never use the real keys), `docs/hindi-review.md`, `README.md`.

The name form on the caregiver page is rebuilt when the saved name changes, so an old name is never saved again.

## Choices
| Choice | Why |
|---|---|
| Secret link, no login | He may forget a password, and login does not fit the time left |
| Check every 25 seconds, no live connection | Simpler, and enough for this need |
| Browser copy first | The website works even if Supabase is paused |

- [x] **Design approved**
