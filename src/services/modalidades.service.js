// src/services/modalidades.service.js
const repositorio = require("../repositories/modalidades.repository")
const turmasServico = require("./turmas.service")
const { criarErro } = require("./erros")

module.exports = {
  async index() {
    return repositorio.index()
  },

  async show(id) {
    const modalidade = await repositorio.show(id)

    if (!modalidade) {
      throw criarErro("Modalidade não encontrada", 404)
    }

    return modalidade
  },

  async create(dados) {
    const modalidade = {
      nome: dados.nome,
      descricao: dados.descricao
    }

    validar(modalidade)

    // Regra: nome não pode repetir
    const existente = await repositorio.buscarPorNome(modalidade.nome.trim())
    if (existente) {
      throw criarErro("Já existe uma modalidade com este nome", 409)
    }

    modalidade.nome = modalidade.nome.trim()

    return repositorio.create(modalidade)
  },

  async update(id, dados) {
    const atual = await repositorio.show(id)

    if (!atual) {
      throw criarErro("Modalidade não encontrada", 404)
    }

    // Campos não enviados mantêm o valor atual
    const modalidade = {
      nome: dados.nome !== undefined ? dados.nome : atual.nome,
      descricao: dados.descricao !== undefined ? dados.descricao : atual.descricao
    }

    validar(modalidade)

    const existente = await repositorio.buscarPorNome(modalidade.nome.trim())
    if (existente && existente.id !== id) {
      throw criarErro("Já existe uma modalidade com este nome", 409)
    }

    modalidade.nome = modalidade.nome.trim()

    return repositorio.update(id, modalidade)
  },

  async delete(id) {
    const modalidade = await repositorio.show(id)

    if (!modalidade) {
      throw criarErro("Modalidade não encontrada", 404)
    }

    // Regra 7: modalidade com turmas não pode ser removida
    const totalTurmas = await repositorio.contarTurmas(id)
    if (totalTurmas > 0) {
      throw criarErro(
        `A modalidade possui ${totalTurmas} turma(s) vinculada(s). Remova ou transfira as turmas antes de excluí-la`,
        409
      )
    }

    return repositorio.delete(id)
  },

  async turmas(id) {
    const modalidade = await repositorio.show(id)

    if (!modalidade) {
      throw criarErro("Modalidade não encontrada", 404)
    }

    return turmasServico.index({ modalidadeId: id })
  }
}

// --- Funções internas ---

function validar(modalidade) {
  if (typeof modalidade.nome !== "string" || modalidade.nome.trim().length < 2) {
    throw criarErro("O nome é obrigatório e deve ter ao menos 2 caracteres", 400)
  }

  if (modalidade.descricao !== undefined && modalidade.descricao !== null && typeof modalidade.descricao !== "string") {
    throw criarErro("A descrição deve ser um texto", 400)
  }
}
