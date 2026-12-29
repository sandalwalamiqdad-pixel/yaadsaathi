// Helpers for reading words in English and Hindi. Used by the question helper
// and to notice when a routine is a medicine.
const MEDICINE_WORDS =
  /^(medic|medec|tablet|capsule|syrup|injection|insulin|drug|prescription|painkiller|antibiotic|dawai|meds?$|pills?$|dos(e|es|age)$|mg$)/

// Hindi medicine words, as they look after "simplify" below.
const HINDI_MEDICINE_WORDS =
  /^(दवा|गोली|गोलि|टैबलेट|टेबलेट|कैप्सूल|सिरप|इंजेक्शन|इन्जेक्शन|इंसुलिन|इन्सुलिन|खुराक|डोज|नुस्ख|औषध|मेडिसिन|मेडिसन|एंटीबायोटिक|पेनकिलर|मिलीग्राम|एमजी$)/

// Some Hindi letters can be typed in more than one way, like फ़ोन and फोन, or
// करूँ and करूं. This makes them the same. The codes are the dot below a letter
// (nukta), two invisible joining characters, and the two signs for a nasal sound.
export function simplify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\u093C|\u200C|\u200D/g, '')
    .replace(/\u0901/g, '\u0902')
}

// "Who is Asha?" becomes ['who', 'is', 'asha']. This also works for Hindi letters.
export function getWords(text) {
  return simplify(text).match(/[\p{L}\p{M}\p{N}]+/gu) || []
}

export function hasMedicineWord(words) {
  return words.some((word) => MEDICINE_WORDS.test(word) || HINDI_MEDICINE_WORDS.test(word))
}
