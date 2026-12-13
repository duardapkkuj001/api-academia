// src/repositories/relatorios.repository.js
const db = require("../infra/database")

module.exports = {
  // LEFT JOIN para que modalidades sem turma (ou sem aluno) apareçam com 0
  async alunosPorModalidade() {
    return db("modalidades")
      .leftJoin("turmas", "turmas.modalidade_id", "modalidades.id")
      .leftJoin("inscricoes", function() {
        this.on("inscricoes.turma_id", "turmas.id").andOnVal("inscricoes.ativa", true)
      })
      .select("modalidades.id", "modalidades.nome")
      // DISTINCT: o mesmo aluno em duas turmas da modalidade conta uma vez
      .countDistinct("inscricoes.usuario_id as total_alunos")
      .groupBy("modalidades.id")
      .orderBy("total_alunos", "desc")
  },

  async ocupacao() {
    return db("turmas")
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .leftJoin("inscricoes", function() {
        this.on("inscricoes.turma_id", "turmas.id").andOnVal("inscricoes.ativa", true)
      })
      .select(
        "turmas.id",
        "turmas.dia_semana",
        "turmas.horario",
        "turmas.vagas",
        "modalidades.nome as modalidade_nome"
      )
      .count("inscricoes.id as vagas_ocupadas")
      .groupBy("turmas.id")
      .orderBy("turmas.id", "asc")
  }
}
