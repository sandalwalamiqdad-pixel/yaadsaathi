import { en } from './en.js'
import { hi } from './hi.js'

const texts = { en, hi }

// Gives the function "t" for one language. t('callPerson', { name, relation })
// finds the text and fills in the words in {curly brackets}.
export function getTranslator(language) {
  return function t(key, values = {}) {
    return texts[language][key].replace(/\{(\w+)\}/g, (_, name) => values[name])
  }
}
