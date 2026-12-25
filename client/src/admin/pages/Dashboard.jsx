import { Link } from 'react-router'
import useLoad from '../useLoad'
import { Empty, LoadError, Loading, PageHead } from '../ui'

const when = (iso) => new Date(iso).toLocaleDateString('en-GB', { dateStyle: 'medium' })

export default function Dashboard() {
  const { data, error, loading } = useLoad('/api/admin/summary')
  if (error) return <LoadError error={error} />
  return (
    <>
      <PageHead title="Dashboard" />
      {loading || !data ? (
        <Loading />
      ) : (
        <>
          <div className="adm-tiles">
            <section className="adm-tile adm-tile--navy" aria-labelledby="tile-programs">
              <h2 id="tile-programs">Open programs</h2>
              <p className="adm-tile-number">{data.programs.open}</p>
              <p className="adm-tile-note">{data.programs.draft} draft · {data.programs.closed} closed</p>
              <Link to="/admin/programs">Manage programs</Link>
            </section>
            <section className="adm-tile adm-tile--orange" aria-labelledby="tile-apps">
              <h2 id="tile-apps">New applications</h2>
              <p className="adm-tile-number">{data.applications.new}</p>
              <p className="adm-tile-note">{data.applications.total} in total</p>
              <Link to="/admin/applications?status=new">Review applications</Link>
            </section>
            <section className="adm-tile adm-tile--light" aria-labelledby="tile-messages">
              <h2 id="tile-messages">Unread messages</h2>
              <p className="adm-tile-number">{data.messages.unread}</p>
              <p className="adm-tile-note">{data.messages.total} in total</p>
              <Link to="/admin/messages">Read messages</Link>
            </section>
            <section className="adm-tile adm-tile--blue" aria-labelledby="tile-forms">
              <h2 id="tile-forms">Forms</h2>
              <p className="adm-tile-number">{data.forms.total}</p>
              <p className="adm-tile-note">application forms</p>
              <Link to="/admin/forms">Manage forms</Link>
            </section>
          </div>

          <p className="adm-content-strip">
            <span>Team members: <strong>{data.team.total}</strong> ({data.team.visible} shown) · <Link to="/admin/team">Manage team</Link></span>
            <span>Gallery images: <strong>{data.gallery.total}</strong> · <Link to="/admin/gallery">Manage gallery</Link></span>
          </p>

          <div className="adm-pair">
            <section aria-labelledby="latest-apps">
              <div className="adm-pair-head">
                <h2 id="latest-apps">Latest applications</h2>
                <Link to="/admin/applications">View all</Link>
              </div>
              {data.latestApplications.length === 0 ? (
                <Empty>No applications yet. They will show up here as soon as someone applies.</Empty>
              ) : (
                <ul className="adm-list">
                  {data.latestApplications.map((a) => (
                    <li key={a.id}>
                      <span className="adm-list-main">
                        <Link className="adm-list-title" to={`/admin/applications/${a.id}`}>{a.applicant}</Link>
                        <span className="adm-list-meta">{a.program_title} · {when(a.created_at)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section aria-labelledby="latest-msgs">
              <div className="adm-pair-head">
                <h2 id="latest-msgs">Latest messages</h2>
                <Link to="/admin/messages">View all</Link>
              </div>
              {data.latestMessages.length === 0 ? (
                <Empty>No messages yet. Messages from the contact form will show up here.</Empty>
              ) : (
                <ul className="adm-list">
                  {data.latestMessages.map((m) => (
                    <li key={m.id}>
                      <span className="adm-list-main">
                        <Link className="adm-list-title" to="/admin/messages">{m.subject}</Link>
                        <span className="adm-list-meta">{m.name} · {when(m.created_at)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  )
}
