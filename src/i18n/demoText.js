// Shows the demo family in the chosen language. Only words that are exactly the
// same as a demo word change. Everything else a family writes stays as it is.
import { en } from './en.js'
import { hi } from './hi.js'

const demoKeys = Object.keys(en).filter((key) => key.startsWith('demoText_'))

function translateWord(text, t) {
  const key = demoKeys.find((demoKey) => en[demoKey] === text || hi[demoKey] === text)
  return key ? t(key) : text
}

function translateList(items, t) {
  return items.map((item) =>
    Object.fromEntries(Object.entries(item).map(([name, value]) => [name, translateWord(value, t)])),
  )
}

export function translateDemo(data, t) {
  return {
    ...data,
    personName: translateWord(data.personName, t),
    routines: translateList(data.routines, t),
    family: translateList(data.family, t),
    songs: translateList(data.songs, t),
    contacts: translateList(data.contacts, t),
  }
}
