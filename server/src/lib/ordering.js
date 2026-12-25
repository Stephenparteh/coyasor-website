import { HttpError } from './errors.js'

// Moves one row up or down inside its list (all rows of the table, or the rows matching `scope`).
// Positions are renumbered 0..n-1 first, so ties or gaps never make a move do nothing.
export async function moveRow(db, table, id, direction, scope = {}) {
  if (direction !== 'up' && direction !== 'down') throw new HttpError(400, 'Choose up or down.')
  await db.transaction(async (trx) => {
    const rows = await trx(table).where(scope).orderBy([{ column: 'position' }, { column: 'id' }]).select('id', 'position')
    const index = rows.findIndex((r) => r.id === id)
    if (index === -1) throw new HttpError(404, 'Not found.')
    const target = index + (direction === 'up' ? -1 : 1)
    if (target >= 0 && target < rows.length) [rows[index], rows[target]] = [rows[target], rows[index]]
    for (const [position, row] of rows.entries()) {
      if (row.position !== position) await trx(table).where({ id: row.id }).update({ position })
    }
  })
}

// The position for a new row at the end of a list.
export async function nextPosition(db, table, scope = {}) {
  const [{ m }] = await db(table).where(scope).max({ m: 'position' })
  return m === null || m === undefined ? 0 : Number(m) + 1
}
