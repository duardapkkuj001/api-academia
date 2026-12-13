// src/repositories/usuarios.repository.js
const db = require("../infra/database")

const TABELA = "usuarios"

// Nunca expõe senha_hash nas consultas públicas
const COLUNAS_PUBLICAS = [
  "id",
  "nome",
  "email",
  "matricula",
  "papel",
  "criado_em"
]

module.exports = {
  async index() {
    return db(TABELA).select(COLUNAS_PUBLICAS).orderBy("nome", "asc")
  },

  async show(id) {
    return db(TABELA).select(COLUNAS_PUBLICAS).where({ id }).first()
  },

  async create(dados) {
    const [id] = await db(TABELA).insert(dados)
    return db(TABELA).select(COLUNAS_PUBLICAS).where({ id }).first()
  },

  async update(id, dados) {
    const linhas = await db(TABELA).where({ id }).update(dados)

    if (linhas === 0) return null

    return db(TABELA).select(COLUNAS_PUBLICAS).where({ id }).first()
  },

  async delete(id) {
    const linhas = await db(TABELA).where({ id }).del()
    return linhas > 0
  },

  async buscarPorEmail(email) {
    return db(TABELA).select(COLUNAS_PUBLICAS).where({ email }).first()
  },

  // Uso exclusivo da autenticação (login)
  async buscarComSenhaPorEmail(email) {
    return db(TABELA)
      .select([...COLUNAS_PUBLICAS, "senha_hash"])
      .where({ email })
      .first()
  },

  async buscarPorMatricula(matricula) {
    return db(TABELA).select(COLUNAS_PUBLICAS).where({ matricula }).first()
  }
}
