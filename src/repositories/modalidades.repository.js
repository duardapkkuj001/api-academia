// src/repositories/modalidades.repository.js
const db = require("../infra/database")

const TABELA = "modalidades"

module.exports = {
  async index() {
    return db(TABELA).select("*").orderBy("nome", "asc")
  },

  async show(id) {
    return db(TABELA).where({ id }).first()
  },

  async create(dados) {
    const [id] = await db(TABELA).insert(dados)
    return db(TABELA).where({ id }).first()
  },

  async update(id, dados) {
    const linhas = await db(TABELA).where({ id }).update(dados)

    if (linhas === 0) return null

    return db(TABELA).where({ id }).first()
  },

  async delete(id) {
    const linhas = await db(TABELA).where({ id }).del()
    return linhas > 0
  },

  async buscarPorNome(nome) {
    return db(TABELA).where({ nome }).first()
  },

  // Quantas turmas estão vinculadas a esta modalidade
  async contarTurmas(id) {
    const resultado = await db("turmas")
      .where({ modalidade_id: id })
      .count("id as total")
      .first()

    return resultado.total
  }
}
