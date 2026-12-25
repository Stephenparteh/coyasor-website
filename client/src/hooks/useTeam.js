import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { team as staticTeam } from '../data/team'

const FOCUS = { top: '50% 20%', center: '50% 50%' }

// Turns an API member into the shape TeamCard uses. Social icons exist only for links that were entered.
const fromApi = (m) => ({
  name: m.name,
  role: m.role,
  image: m.photo ? { src: m.photo, alt: `Portrait of ${m.name}`, position: FOCUS[m.photo_focus] ?? FOCUS.top } : undefined,
  socials: m.socials ?? {},
})

let shared = null
const load = () => {
  if (shared && Date.now() - shared.at < 30000) return shared.promise
  const promise = api.get('/api/team').then((data) => data.members.map(fromApi))
  shared = { at: Date.now(), promise }
  promise.catch(() => { shared = null })
  return promise
}

// The team from the database. If the API cannot be reached, or has nobody to show, the built-in list is used.
export default function useTeam() {
  const [members, setMembers] = useState(staticTeam)
  useEffect(() => {
    let live = true
    load()
      .then((list) => live && list.length && setMembers(list))
      .catch(() => {})
    return () => { live = false }
  }, [])
  return members
}
