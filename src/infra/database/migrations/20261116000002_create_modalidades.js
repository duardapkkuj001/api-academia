exports.up = function(knex) {
  return knex.schema.createTable("modalidades", function(tabela) {
    tabela.increments("id")
    tabela.string("nome").notNullable().unique()
    tabela.string("descricao")
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable("modalidades")
}
