// src/services/inscricoes.service.js
const repositorio = require("../repositories/inscricoes.repository")
const usuariosRepositorio = require("../repositories/usuarios.repository")
const turmasRepositorio = require("../repositories/turmas.repository")
const { criarErro } = require("./erros")

module.exports = {
  async index(filtros, usuarioAutenticado) {
    const filtrosAplicados = { ...filtros }

    // Regra 2:
    // - Aluno recebe somente as próprias inscrições, mesmo que envie ?usuario com outro id
    // - Professor recebe somente as inscrições das próprias turmas
    // - Coordenador vê tudo (podendo filtrar livremente)
    if (usuarioAutenticado.papel === "aluno") {
      filtrosAplicados.usuarioId = usuarioAutenticado.id
    } else if (usuarioAutenticado.papel === "professor") {
      filtrosAplicados.professorId = usuarioAutenticado.id
    }

    const linhas = await repositorio.index(filtrosAplicados)
    return linhas.map(formatar)
  },

  async show(id, usuarioAutenticado) {
    const inscricao = await repositorio.show(id)

    if (!inscricao) {
      throw criarErro("Inscrição não encontrada", 404)
    }

    // Regra de posse (403 se acessar inscrição sem permissão)
    if (usuarioAutenticado.papel === "aluno" && inscricao.usuario_id !== usuarioAutenticado.id) {
      throw criarErro("Você não tem permissão para acessar esta inscrição", 403)
    }

    if (usuarioAutenticado.papel === "professor" && inscricao.turma_professor_id !== usuarioAutenticado.id) {
      throw criarErro("Você não tem permissão para acessar esta inscrição", 403)
    }

    return formatar(inscricao)
  },

  // Regra 1: recebe apenas turma_id; usuario_id vem do token
  async create(dados, usuarioAutenticado) {
    const usuario_id = usuarioAutenticado.id
    const { turma_id } = dados

    if (!Number.isInteger(turma_id)) {
      throw criarErro("turma_id é obrigatório e deve ser um número inteiro", 400)
    }

    const usuario = await usuariosRepositorio.show(usuario_id)
    if (!usuario) {
      throw criarErro("Aluno inexistente", 400)
    }

    // O show da turma já traz vagas_ocupadas, calculado no banco
    const turma = await turmasRepositorio.show(turma_id)
    if (!turma) {
      throw criarErro("Turma inexistente", 400)
    }

    // Regra: o aluno já está nesta turma?
    const jaInscrito = await repositorio.buscarAtivaDoUsuario(usuario_id, turma_id)
    if (jaInscrito) {
      throw criarErro("Este aluno já possui uma inscrição ativa nesta turma", 409)
    }

    // Regra: a turma ainda tem vaga?
    if (turma.vagas_ocupadas >= turma.vagas) {
      throw criarErro("Esta turma não tem mais vagas disponíveis", 409)
    }

    const criada = await repositorio.create({ usuario_id, turma_id })
    return formatar(criada)
  },

  // Cancelar é marcar ativa = false, nunca apagar
  async cancelar(id, usuarioAutenticado) {
    const inscricao = await repositorio.show(id)

    if (!inscricao) {
      throw criarErro("Inscrição não encontrada", 404)
    }

    // Regra de posse: aluno só cancela as próprias inscrições; coordenador pode cancelar qualquer uma
    if (usuarioAutenticado.papel === "aluno" && inscricao.usuario_id !== usuarioAutenticado.id) {
      throw criarErro("Você não tem permissão para cancelar a inscrição de outro aluno", 403)
    }

    // Não cancela duas vezes
    if (!inscricao.ativa) {
      throw criarErro("Esta inscrição já foi cancelada", 409)
    }

    const cancelada = await repositorio.cancelar(id)
    return formatar(cancelada)
  }
}

// --- Funções internas ---

function formatar(linha) {
  return {
    id: linha.id,
    dataInscricao: linha.data_inscricao,
    // O SQLite guarda booleano como 0/1
    ativa: Boolean(linha.ativa),
    aluno: {
      id: linha.usuario_id,
      nome: linha.usuario_nome,
      matricula: linha.usuario_matricula
    },
    turma: {
      id: linha.turma_id,
      diaSemana: linha.turma_dia_semana,
      horario: linha.turma_horario,
      professor: linha.turma_professor,
      professorId: linha.turma_professor_id
    },
    modalidade: { id: linha.modalidade_id, nome: linha.modalidade_nome }
  }
}
