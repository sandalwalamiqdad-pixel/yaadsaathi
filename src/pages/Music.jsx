import { useState } from 'react'
import { PlayIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { isWebLink } from '../lib/links.js'
import { loadData } from '../lib/storage.js'

export default function Music() {
  const { songs } = loadData()

  return (
    <>
      <TitleBar
        title="Music"
        readText={
          songs.length === 0
            ? 'There are no songs yet. Ask your family to add one.'
            : `Choose a song to play. ${songs.map((song) => `${song.title}.`).join(' ')}`
        }
      />

      {songs.length === 0 ? (
        <p className="card">There are no songs yet. Ask your family to add one.</p>
      ) : (
        <p>Choose a song to play.</p>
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
  const [showMessage, setShowMessage] = useState(false)

  const label = (
    <>
      <span className="song-icon"><PlayIcon /></span>
      Play {song.title}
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
        {showMessage && <p className="message">Ask your family to add this song.</p>}
      </div>
    </>
  )
}
