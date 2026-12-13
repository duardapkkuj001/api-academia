// Depende de usuarios e turmas: é a última a ser criada
exports.up = function(knex) {
  return knex.schema.createTable("inscricoes", function(tabela) {
    tabela.increments("id")
    tabela.timestamp("data_inscricao").defaultTo(knex.fn.now())
    tabela.boolean("ativa").notNullable().defaultTo(true)

    // CASCADE: ao remover um aluno ou uma turma (já sem inscrições ativas),
    // o histórico de inscrições dele(a) vai junto, em vez de virar órfão
    tabela
      .integer("usuario_id")
      .notNullable()
      .references("id")
      .inTable("usuarios")
      .onDelete("CASCADE")
    tabela
      .integer("turma_id")
      .notNullable()
      .references("id")
      .inTable("turmas")
      .onDelete("CASCADE")
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable("inscricoes")
}
