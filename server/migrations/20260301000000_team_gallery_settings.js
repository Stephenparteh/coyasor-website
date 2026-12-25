// Team members, gallery images and editable site details.
export async function up(knex) {
  await knex.schema.createTable('team_members', (t) => {
    t.increments('id')
    t.string('name', 120).notNullable()
    t.string('role', 200).notNullable()
    t.string('photo', 300)
    t.string('photo_focus', 10).notNullable().defaultTo('top') // top | center
    t.integer('position').notNullable().defaultTo(0)
    t.boolean('visible').notNullable().defaultTo(true)
    t.string('facebook_url', 300)
    t.string('x_url', 300)
    t.string('linkedin_url', 300)
    t.string('created_at', 30).notNullable()
    t.string('updated_at', 30).notNullable()
    t.index('position')
  })

  await knex.schema.createTable('gallery_images', (t) => {
    t.increments('id')
    t.string('image', 300).notNullable()
    t.string('alt', 200).notNullable()
    t.string('caption', 300)
    t.string('section', 20).notNullable() // diplomacy | democracy | climate | empowerment | general
    t.integer('position').notNullable().defaultTo(0)
    t.boolean('visible').notNullable().defaultTo(true)
    t.string('created_at', 30).notNullable()
    t.index(['section', 'position'])
  })

  await knex.schema.createTable('site_settings', (t) => {
    t.string('key', 40).primary()
    t.text('value').notNullable() // JSON text
    t.string('updated_at', 30).notNullable()
  })
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('site_settings')
  await knex.schema.dropTableIfExists('gallery_images')
  await knex.schema.dropTableIfExists('team_members')
}
