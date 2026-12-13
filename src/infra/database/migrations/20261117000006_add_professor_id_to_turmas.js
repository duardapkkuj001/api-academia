exports.up = function(knex) {
  return knex.schema.alterTable("turmas", function(tabela) {
    tabela
      .integer("professor_id")
      .nullable()
      .references("id")
      .inTable("usuarios")
      .onDelete("SET NULL")
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable("turmas", function(tabela) {
    tabela.dropColumn("professor_id")
  })
}
