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
          <section className="admin-card" aria-labelledby="tile-apps">
            <h2 id="tile-apps">Applications</h2>
            <p className="admin-big">{data.applications.new}</p>
            <p className="admin-hint">new of {data.applications.total}</p>
            <Link to="/admin/applications?status=new">Review applications</Link>
          </section>
        </div>
      )}
      {data && (
        <div className="admin-tiles">
          <section className="admin-card" aria-labelledby="latest-apps">
            <h2 id="latest-apps">Latest applications</h2>
            {data.latestApplications.length === 0 ? (
              <p>None yet.</p>
            ) : (
              <ul className="admin-list">
                {data.latestApplications.map((a) => (
                  <li key={a.id}>
                    <Link to={`/admin/applications/${a.id}`}>{a.applicant}</Link> · {a.program_title}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="admin-card" aria-labelledby="latest-msgs">
            <h2 id="latest-msgs">Latest messages</h2>
            {data.latestMessages.length === 0 ? (
              <p>None yet.</p>
            ) : (
              <ul className="admin-list">
                {data.latestMessages.map((m) => (
                  <li key={m.id}>
                    <Link to="/admin/messages">{m.name}</Link> · {m.subject}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  )
}
