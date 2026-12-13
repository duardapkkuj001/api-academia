exports.up = function(knex) {
  return knex.schema.alterTable("usuarios", function(tabela) {
    tabela.text("senha_hash")
    tabela.text("papel").notNullable().defaultTo("aluno")
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable("usuarios", function(tabela) {
    tabela.dropColumn("papel")
    tabela.dropColumn("senha_hash")
  })
}
