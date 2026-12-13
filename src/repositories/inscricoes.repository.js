// src/repositories/inscricoes.repository.js
const db = require("../infra/database")

const TABELA = "inscricoes"

const COLUNAS = [
  "inscricoes.id",
  "inscricoes.data_inscricao",
  "inscricoes.ativa",
  "usuarios.id as usuario_id",
  "usuarios.nome as usuario_nome",
  "usuarios.matricula as usuario_matricula",
  "turmas.id as turma_id",
  "turmas.dia_semana as turma_dia_semana",
  "turmas.horario as turma_horario",
  "turmas.professor as turma_professor",
  "turmas.professor_id as turma_professor_id",
  "modalidades.id as modalidade_id",
  "modalidades.nome as modalidade_nome"
]

module.exports = {
  async index(filtros = {}) {
    const consulta = db(TABELA)
      .innerJoin("usuarios", "inscricoes.usuario_id", "usuarios.id")
      .innerJoin("turmas", "inscricoes.turma_id", "turmas.id")
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .select(COLUNAS)

    if (filtros.ativa !== undefined) {
      consulta.where("inscricoes.ativa", filtros.ativa)
    }

    if (filtros.turmaId) {
      consulta.where("inscricoes.turma_id", filtros.turmaId)
    }

    if (filtros.usuarioId) {
      consulta.where("inscricoes.usuario_id", filtros.usuarioId)
    }

    if (filtros.professorId) {
      consulta.where("turmas.professor_id", filtros.professorId)
    }

    return consulta.orderBy("inscricoes.id", "asc")
  },

  async show(id) {
    return db(TABELA)
      .innerJoin("usuarios", "inscricoes.usuario_id", "usuarios.id")
      .innerJoin("turmas", "inscricoes.turma_id", "turmas.id")
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .select(COLUNAS)
      .where("inscricoes.id", id)
      .first()
  },

  async create(dados) {
    const [id] = await db(TABELA).insert(dados)

    return db(TABELA)
      .innerJoin("usuarios", "inscricoes.usuario_id", "usuarios.id")
      .innerJoin("turmas", "inscricoes.turma_id", "turmas.id")
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .select(COLUNAS)
      .where("inscricoes.id", id)
      .first()
  },

  // Não existe update nem delete: a inscrição é cancelada, nunca apagada

  async contarAtivasDaTurma(turmaId) {
    const resultado = await db(TABELA)
      .where({ turma_id: turmaId, ativa: true })
      .count("id as total")
      .first()

    return resultado.total
  },

  async buscarAtivaDoUsuario(usuarioId, turmaId) {
    return db(TABELA)
      .where({ usuario_id: usuarioId, turma_id: turmaId, ativa: true })
      .first()
  },

  async cancelar(id) {
    await db(TABELA).where({ id }).update({ ativa: false })

    return db(TABELA)
      .innerJoin("usuarios", "inscricoes.usuario_id", "usuarios.id")
      .innerJoin("turmas", "inscricoes.turma_id", "turmas.id")
      .innerJoin("modalidades", "turmas.modalidade_id", "modalidades.id")
      .select(COLUNAS)
      .where("inscricoes.id", id)
      .first()
  }
}
