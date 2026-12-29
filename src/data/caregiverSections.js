import { formatTime } from '../lib/dates.js'
import { isWebLink } from '../lib/links.js'
import { checkPhone, checkSongLink } from '../lib/validate.js'

// Describes the four lists on the caregiver page, so one component can show them all.
// "required" is the message shown when that field is empty.
// "t" gives the text in the chosen language.
export const getCaregiverSections = (t) => [
  {
    key: 'routines',
    title: t('routines'),
    addLabel: t('addRoutine'),
    emptyText: t('noRoutines'),
    note: t('routinesNote'),
    getName: (routine) => routine.title,
    getDetail: (routine) => formatTime(routine.time, t),
    fields: [
      { name: 'title', label: t('whatToDo'), required: t('whatToDoNeeded'), hint: t('whatToDoHint') },
      { name: 'time', label: t('time'), type: 'time', required: t('timeNeeded') },
      {
        name: 'icon',
        label: t('picture'),
        options: [
          { value: 'clock', label: t('pictureClock') },
          { value: 'food', label: t('pictureFood') },
          { value: 'medicine', label: t('pictureMedicine') },
          { value: 'walk', label: t('pictureWalk') },
        ],
      },
    ],
  },
  {
    key: 'family',
    title: t('family'),
    addLabel: t('addFamily'),
    emptyText: t('noFamily'),
    getName: (member) => member.name,
    getDetail: (member) => member.relation,
    fields: [
      { name: 'name', label: t('name'), required: t('nameNeeded') },
      { name: 'relation', label: t('relation'), required: t('relationNeeded') },
      { name: 'note', label: t('kindNote'), hint: t('kindNoteHint'), maxLength: 120 },
      {
        name: 'photo',
        label: t('picture'),
        options: [
          { value: '', label: t('pictureLetter') },
          { value: '/images/asha.svg', label: t('pictureWoman') },
          { value: '/images/rohan.svg', label: t('pictureBoy') },
        ],
      },
    ],
  },
  {
    key: 'songs',
    title: t('songs'),
    addLabel: t('addSong'),
    emptyText: t('noSongsYet'),
    getName: (song) => song.title,
    getDetail: (song) => (isWebLink(song.link) ? t('songLinkAdded') : t('noLinkYet')),
    fields: [
      { name: 'title', label: t('songName'), required: t('songNameNeeded') },
      { name: 'link', label: t('songLink'), type: 'url', hint: t('songLinkHint'), check: (link) => checkSongLink(link, t), maxLength: 500 },
    ],
  },
  {
    key: 'contacts',
    title: t('contacts'),
    addLabel: t('addContact'),
    emptyText: t('noContacts'),
    note: t('contactsNote'),
    getName: (contact) => `${contact.name} (${contact.relation})`,
    getDetail: (contact) => contact.phone,
    fields: [
      { name: 'name', label: t('name'), required: t('nameNeeded') },
      { name: 'relation', label: t('relation'), required: t('relationNeeded') },
      { name: 'phone', label: t('phoneNumber'), type: 'tel', required: t('phoneNeeded'), check: (phone) => checkPhone(phone, t), maxLength: 25 },
    ],
  },
]
