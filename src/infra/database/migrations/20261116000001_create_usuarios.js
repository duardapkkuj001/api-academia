exports.up = function(knex) {
  return knex.schema.createTable("usuarios", function(tabela) {
    tabela.increments("id")
    tabela.string("nome").notNullable()
    tabela.string("email").notNullable().unique()
    tabela.string("matricula").notNullable().unique()
    tabela.timestamp("criado_em").defaultTo(knex.fn.now())
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable("usuarios")
}
