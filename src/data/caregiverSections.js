import { formatTime } from '../lib/dates.js'
import { isWebLink } from '../lib/links.js'
import { checkPhone, checkSongLink } from '../lib/validate.js'

// Describes the four lists on the caregiver page, so one component can show them all.
// "required" is the message shown when that field is empty.
export const caregiverSections = [
  {
    key: 'routines',
    title: 'Routines',
    addLabel: 'Add routine',
    emptyText: 'No routines yet.',
    note: 'Changing a routine here does not change its calendar reminder.',
    getName: (routine) => routine.title,
    getDetail: (routine) => formatTime(routine.time),
    fields: [
      { name: 'title', label: 'What to do', required: 'Please write what to do.', hint: 'Do not add medicine names or doses.' },
      { name: 'time', label: 'Time', type: 'time', required: 'Please choose a time.' },
      {
        name: 'icon',
        label: 'Picture',
        options: [
          { value: 'clock', label: 'Clock' },
          { value: 'food', label: 'Food' },
          { value: 'medicine', label: 'Medicine' },
          { value: 'walk', label: 'Walk' },
        ],
      },
    ],
  },
  {
    key: 'family',
    title: 'Family',
    addLabel: 'Add family member',
    emptyText: 'No family members yet.',
    getName: (member) => member.name,
    getDetail: (member) => member.relation,
    fields: [
      { name: 'name', label: 'Name', required: 'Please write a name.' },
      { name: 'relation', label: 'Relation', required: 'Please write the relation, like Daughter.' },
      { name: 'note', label: 'Kind note (optional)', hint: 'Example: Visits every Sunday', maxLength: 120 },
      {
        name: 'photo',
        label: 'Picture',
        options: [
          { value: '', label: 'First letter' },
          { value: '/images/asha.svg', label: 'Drawing of a woman' },
          { value: '/images/rohan.svg', label: 'Drawing of a boy' },
        ],
      },
    ],
  },
  {
    key: 'songs',
    title: 'Songs',
    addLabel: 'Add song',
    emptyText: 'No songs yet.',
    getName: (song) => song.title,
    getDetail: (song) => (isWebLink(song.link) ? 'Song link added' : 'No link yet'),
    fields: [
      { name: 'title', label: 'Song name', required: 'Please write the song name.' },
      { name: 'link', label: 'Song link (optional)', type: 'url', hint: 'Copy it from YouTube or another music website.', check: checkSongLink, maxLength: 500 },
    ],
  },
  {
    key: 'contacts',
    title: 'Contacts',
    addLabel: 'Add contact',
    emptyText: 'No contacts yet. Add one so the Call button works.',
    note: 'The first contact is the one on the Call button.',
    getName: (contact) => `${contact.name} (${contact.relation})`,
    getDetail: (contact) => contact.phone,
    fields: [
      { name: 'name', label: 'Name', required: 'Please write a name.' },
      { name: 'relation', label: 'Relation', required: 'Please write the relation, like Daughter.' },
      { name: 'phone', label: 'Phone number', type: 'tel', required: 'Please write a phone number.', check: checkPhone, maxLength: 25 },
    ],
  },
]
