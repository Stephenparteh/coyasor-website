// Portable on purpose: plain column types only, JSON is stored as text, dates as ISO strings.
export async function up(knex) {
  await knex.schema.createTable('users', (t) => {
    t.increments('id')
    t.string('email', 255).notNullable().unique()
    t.string('password_hash', 255).notNullable()
    t.string('role', 20).notNullable().defaultTo('admin')
    t.string('created_at', 30).notNullable()
  })

  await knex.schema.createTable('programs', (t) => {
    t.increments('id')
    t.string('slug', 100).notNullable().unique()
    t.string('title', 150).notNullable()
    t.string('summary', 300).notNullable()
    t.text('description').notNullable()
    t.string('image_path', 300)
    t.string('image_alt', 200)
    t.string('status', 10).notNullable().defaultTo('draft') // draft | open | closed
    t.string('deadline', 10) // YYYY-MM-DD, or null
    t.integer('form_id') // unused until the form builder exists (Session 2)
    t.string('created_at', 30).notNullable()
    t.string('updated_at', 30).notNullable()
    t.index('status')
  })

  await knex.schema.createTable('contact_messages', (t) => {
    t.increments('id')
    t.string('name', 100).notNullable()
    t.string('email', 200).notNullable()
    t.string('subject', 200).notNullable()
    t.text('message').notNullable()
    t.boolean('is_read').notNullable().defaultTo(false)
    t.string('created_at', 30).notNullable()
    t.index('created_at')
  })
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('contact_messages')
  await knex.schema.dropTableIfExists('programs')
  await knex.schema.dropTableIfExists('users')
}
