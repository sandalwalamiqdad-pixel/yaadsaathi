// Fake data for the demo family. Never put real names or numbers here.
// The Hindi words for it are in src/i18n/hi.js (demoText_...).
// Routine times use the 24-hour clock ("17:00") so they are easy to sort.
export const demoData = {
  language: 'en', // or 'hi'
  personName: 'Demo Grandpa',
  routines: [
    { id: 'routine-1', time: '08:00', title: 'Breakfast', icon: 'food' },
    { id: 'routine-2', time: '09:00', title: 'Morning medicine', icon: 'medicine' },
    { id: 'routine-3', time: '17:00', title: 'Evening walk', icon: 'walk' },
  ],
  family: [
    { id: 'family-1', name: 'Asha', relation: 'Daughter', note: 'Visits every Sunday', photo: '/images/asha.svg' },
    { id: 'family-2', name: 'Rohan', relation: 'Grandson', note: 'Loves playing cricket with you', photo: '/images/rohan.svg' },
  ],
  songs: [
    { id: 'song-1', title: 'Morning bhajan', link: '' },
    { id: 'song-2', title: 'Old film songs', link: '' },
    { id: 'song-3', title: 'Soft flute music', link: '' },
    { id: 'song-4', title: 'Family wedding songs', link: '' },
  ],
  // The first contact is the main contact.
  contacts: [
    { id: 'contact-1', name: 'Asha', relation: 'Daughter', phone: '00000 00000' },
  ],
  // Which routines were done, and on which day. See src/lib/storage.js.
  done: { date: '', times: {} },
}
