import { cleanDraft } from './draft.js'

const TIME_LIMIT = 25_000

// Sends the message to our own function, which asks the AI. Call it only after
// the caregiver agreed. Gives the draft, or null if anything went wrong.
export async function getDraft(message, language) {
  try {
    const response = await fetch('/api/easy-setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language }),
      signal: AbortSignal.timeout(TIME_LIMIT),
    })
    return response.ok ? cleanDraft(await response.json()) : null
  } catch {
    return null
  }
}
