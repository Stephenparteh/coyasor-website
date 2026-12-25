import { useStats } from '../../hooks/useSiteSettings'
import useCountUp from '../../hooks/useCountUp'
import './Stats.css'

const format = (n) => n.toLocaleString('en-US')

function Stat({ value, suffix, label }) {
  const [ref, current] = useCountUp(value)
  return (
    <li ref={ref}>
      <span className="stat-value" aria-hidden="true">
        {format(current)}
        {suffix}
      </span>
      <span className="sr-only">
        {format(value)}
        {suffix}
      </span>
      <span>{label}</span>
    </li>
  )
}

export default function Stats() {
  const stats = useStats()
  return (
    <section className="stats" aria-label="COYASOR in numbers">
      <div className="container">
        <ul className="stats-card">
          {stats.map((stat) => (
            <Stat key={stat.label} {...stat} />
          ))}
        </ul>
      </div>
    </section>
  )
}