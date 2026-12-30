import { useState } from 'react'
import { PlayIcon } from '../components/Icons.jsx'
import { DiyaSoftIcon, FluteSoftIcon, MarigoldSoftIcon, NoteSoftIcon, RadioSoftIcon } from '../components/SoftIcons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { translateDemo } from '../i18n/demoText.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { isWebLink } from '../lib/links.js'
import { useSavedData } from '../lib/useSavedData.js'

// The drawing for each demo song. If the family gives it another name, it gets the music note.
const demoDrawings = [
  { id: 'song-1', titleKey: 'demoText_bhajan', Drawing: DiyaSoftIcon },
  { id: 'song-2', titleKey: 'demoText_filmSongs', Drawing: RadioSoftIcon },
  { id: 'song-3', titleKey: 'demoText_flute', Drawing: FluteSoftIcon },
  { id: 'song-4', titleKey: 'demoText_wedding', Drawing: MarigoldSoftIcon },
]

export default function Music() {
  const { t } = useLanguage()
  const [data] = useSavedData()
  const { songs } = translateDemo(data, t)

  return (
    <>
      <TitleBar
        title={t('music')}
        readText={
          songs.length === 0
            ? t('noSongs')
            : `${t('chooseSong')} ${songs.map((song) => `${song.title}.`).join(' ')}`
        }
      />

      {songs.length === 0 ? (
        <p className="card">{t('noSongs')}</p>
      ) : (
        <p>{t('chooseSong')}</p>
      )}

      <ul className="list list-two-columns">
        {songs.map((song) => (
          <li key={song.id}>
            <SongButton song={song} />
          </li>
        ))}
      </ul>
    </>
  )
}

function SongButton({ song }) {
  const { t } = useLanguage()
  const [showMessage, setShowMessage] = useState(false)

  const demo = demoDrawings.find(({ id, titleKey }) => id === song.id && t(titleKey) === song.title)
  const Drawing = demo ? demo.Drawing : NoteSoftIcon

  const label = (
    <>
      <span className="song-icon"><PlayIcon /></span>
      <span className="song-name">{t('playSong', { title: song.title })}</span>
      <Drawing />
    </>
  )

  if (isWebLink(song.link)) {
    return (
      <a className="card song" href={song.link} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    )
  }

  return (
    <>
      <button type="button" className="card song" onClick={() => setShowMessage(true)}>
        {label}
      </button>
      <div role="status">
        {showMessage && <p className="message">{t('songNotAdded')}</p>}
      </div>
    </>
  )
}
