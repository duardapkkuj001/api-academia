// Depende de modalidades: precisa ser criada depois dela
exports.up = function(knex) {
  return knex.schema.createTable("turmas", function(tabela) {
    tabela.increments("id")
    tabela.string("dia_semana").notNullable()
    tabela.string("horario").notNullable()
    tabela.integer("vagas").notNullable()
    tabela.string("professor").notNullable()
    tabela
      .integer("modalidade_id")
      .notNullable()
      .references("id")
      .inTable("modalidades")
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable("turmas")
}
