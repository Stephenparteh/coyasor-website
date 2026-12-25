import { Link } from 'react-router'
import useLoad from '../useLoad'
import { LoadError } from '../ui'

export default function Dashboard() {
  const { data, error, loading } = useLoad('/api/admin/summary')
  if (error) return <LoadError error={error} />
  return (
    <>
      <h1>Dashboard</h1>
      {loading || !data ? (
        <p role="status">Loading…</p>
      ) : (
        <div className="admin-tiles">
          <section className="admin-card" aria-labelledby="tile-programs">
            <h2 id="tile-programs">Programs</h2>
            <p className="admin-big">{data.programs.total}</p>
            <p className="admin-hint">{data.programs.open} open · {data.programs.draft} draft · {data.programs.closed} closed</p>
            <Link to="/admin/programs">Manage programs</Link>
          </section>
          <section className="admin-card" aria-labelledby="tile-messages">
            <h2 id="tile-messages">Messages</h2>
            <p className="admin-big">{data.messages.unread}</p>
            <p className="admin-hint">unread of {data.messages.total}</p>
            <Link to="/admin/messages">Read messages</Link>
          </section>
        </div>
      )}
    </>
  )
}
