// src/repositories/turmas.repository.js
const db = require("../infra/database")

const TABELA = "turmas"

// Colunas usadas em todas as consultas com relações.
// vagas_ocupadas vem do banco, por agregação (COUNT + GROUP BY)
const COLUNAS = [
  "turmas.id",
  "turmas.dia_semana",
  "turmas.horario",
  "turmas.professor",
  "turmas.professor_id",
  "turmas.vagas",
  "modalidades.id as modalidade_id",
  "modalidades.nome as modalidade_nome",
  db.raw("count(inscricoes.id) as vagas_ocupadas")
]

module.exports = {
  async index(filtros = {}) {
    const consulta = db(TABELA)
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      // Só as inscrições ATIVAS ocupam vaga
      .leftJoin("inscricoes", function() {
        this.on("inscricoes.turma_id", "turmas.id").andOnVal("inscricoes.ativa", true)
      })
      .select(COLUNAS)
      .groupBy("turmas.id")

    if (filtros.modalidadeId) {
      consulta.where("turmas.modalidade_id", filtros.modalidadeId)
    }

    if (filtros.dia) {
      consulta.where("turmas.dia_semana", filtros.dia)
    }

    // Filtro sobre o resultado da agregação: HAVING, e não WHERE
    if (filtros.comVagas) {
      consulta.havingRaw("count(inscricoes.id) < turmas.vagas")
    }

    return consulta.orderBy("turmas.id", "asc")
  },

  async show(id) {
    return db(TABELA)
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .leftJoin("inscricoes", function() {
        this.on("inscricoes.turma_id", "turmas.id").andOnVal("inscricoes.ativa", true)
      })
      .select(COLUNAS)
      .where("turmas.id", id)
      .groupBy("turmas.id")
      .first()
  },

  async create(dados) {
    const [id] = await db(TABELA).insert(dados)

    return db(TABELA)
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .leftJoin("inscricoes", function() {
        this.on("inscricoes.turma_id", "turmas.id").andOnVal("inscricoes.ativa", true)
      })
      .select(COLUNAS)
      .where("turmas.id", id)
      .groupBy("turmas.id")
      .first()
  },

  async update(id, dados) {
    const linhas = await db(TABELA).where({ id }).update(dados)

    if (linhas === 0) return null

    return db(TABELA)
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .leftJoin("inscricoes", function() {
        this.on("inscricoes.turma_id", "turmas.id").andOnVal("inscricoes.ativa", true)
      })
      .select(COLUNAS)
      .where("turmas.id", id)
      .groupBy("turmas.id")
      .first()
  },

  async delete(id) {
    const linhas = await db(TABELA).where({ id }).del()
    return linhas > 0
  }
}
