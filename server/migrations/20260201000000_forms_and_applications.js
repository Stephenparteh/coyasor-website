// Application forms, their fields, the applications people send, and a per-user token version
// (changing the password bumps it, which signs every other session out).
export async function up(knex) {
  await knex.schema.createTable('forms', (t) => {
    t.increments('id')
    t.string('name', 120).notNullable()
    t.string('created_at', 30).notNullable()
    t.string('updated_at', 30).notNullable()
  })

  await knex.schema.createTable('form_fields', (t) => {
    t.increments('id')
    t.integer('form_id').notNullable().references('id').inTable('forms').onDelete('CASCADE')
    t.integer('position').notNullable()
    t.string('type', 20).notNullable()
    t.string('label', 200).notNullable()
    t.string('help_text', 300)
    t.string('placeholder', 200)
    t.boolean('required').notNullable().defaultTo(false)
    t.text('options') // JSON text, only for dropdown / radio / checkboxes
    t.index('form_id')
  })

  await knex.schema.createTable('applications', (t) => {
    t.increments('id')
    t.integer('program_id').notNullable().references('id').inTable('programs')
    t.text('answers').notNullable() // JSON text: { "<field id>": value }
    t.text('fields_snapshot').notNullable() // JSON text: [{ id, type, label }] as the form was when sent
    t.string('status', 12).notNullable().defaultTo('new') // new | reviewed | shortlisted | rejected
    t.text('admin_note')
    t.string('created_at', 30).notNullable()
    t.index('program_id')
    t.index('status')
  })

  await knex.schema.alterTable('users', (t) => {
    t.integer('token_version').notNullable().defaultTo(0)
  })
}

export async function down(knex) {
  await knex.schema.alterTable('users', (t) => t.dropColumn('token_version'))
  await knex.schema.dropTableIfExists('applications')
  await knex.schema.dropTableIfExists('form_fields')
  await knex.schema.dropTableIfExists('forms')
}
