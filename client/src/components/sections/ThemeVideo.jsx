import { useState } from 'react'
import { getYouTubeId } from '../../utils/youtube'
import './ThemeVideo.css'

// Click-to-load: nothing is requested from YouTube's player until the visitor presses play.
export default function ThemeVideo({ video, id }) {
  const [playing, setPlaying] = useState(false)
  const videoId = getYouTubeId(video?.url)
  if (!videoId) return null
  return (
    <section className="section theme-video" aria-labelledby={id}>
      <div className="container">
        <h2 id={id} className="theme-video-heading">
          {video.title}
        </h2>
        <div className="theme-video-frame">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button type="button" aria-label={`Play video: ${video.title}`} onClick={() => setPlaying(true)}>
              <img src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="lazy" />
              <span className="theme-video-play" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}