// Accepts watch?v=, youtu.be/, /embed/ and /shorts/ links. Returns null for anything else.
export function getYouTubeId(url) {
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id = null
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v')
      else {
        const match = u.pathname.match(/^\/(?:embed|shorts)\/([^/?]+)/)
        id = match ? match[1] : null
      }
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null
  } catch {
    return null
  }
}
