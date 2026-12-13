// src/services/turmas.service.js
const repositorio = require("../repositories/turmas.repository")
const modalidadesRepositorio = require("../repositories/modalidades.repository")
const usuariosRepositorio = require("../repositories/usuarios.repository")
const inscricoesServico = require("./inscricoes.service")
const { criarErro } = require("./erros")

const DIAS_DA_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"]

module.exports = {
  async index(filtros) {
    const linhas = await repositorio.index(filtros)
    return linhas.map(formatar)
  },

  async show(id) {
    const turma = await repositorio.show(id)

    if (!turma) {
      throw criarErro("Turma não encontrada", 404)
    }

    return formatar(turma)
  },

  async create(dados) {
    const turma = {
      dia_semana: dados.dia_semana,
      horario: dados.horario,
      vagas: dados.vagas,
      professor: dados.professor,
      professor_id: dados.professor_id !== undefined ? dados.professor_id : null,
      modalidade_id: dados.modalidade_id
    }

    validar(turma)

    const modalidade = await modalidadesRepositorio.show(turma.modalidade_id)
    if (!modalidade) {
      throw criarErro("Modalidade inexistente", 400)
    }

    // Regra 3: se professor_id for informado, precisa ser de um usuário com papel professor
    if (turma.professor_id !== null) {
      await validarProfessorId(turma.professor_id)
    }

    turma.professor = turma.professor.trim()

    const criada = await repositorio.create(turma)
    return formatar(criada)
  },

  async update(id, dados, usuarioAutenticado) {
    const atual = await repositorio.show(id)

    if (!atual) {
      throw criarErro("Turma não encontrada", 404)
    }

    // Regras de acesso para professor:
    // - Só pode alterar a própria turma (403)
    // - Não pode alterar o professor_id da própria turma (403)
    if (usuarioAutenticado.papel === "professor") {
      if (atual.professor_id !== usuarioAutenticado.id) {
        throw criarErro("Você não tem permissão para alterar uma turma de outro professor", 403)
      }

      if (dados.professor_id !== undefined && dados.professor_id !== atual.professor_id) {
        throw criarErro("O professor não pode alterar o professor_id da turma", 403)
      }
    }

    // Só dia, horário, professor, professor_id e vagas podem mudar; a modalidade não
    const turma = {
      dia_semana: dados.dia_semana !== undefined ? dados.dia_semana : atual.dia_semana,
      horario: dados.horario !== undefined ? dados.horario : atual.horario,
      vagas: dados.vagas !== undefined ? dados.vagas : atual.vagas,
      professor: dados.professor !== undefined ? dados.professor : atual.professor,
      professor_id: dados.professor_id !== undefined ? dados.professor_id : atual.professor_id
    }

    validar({ ...turma, modalidade_id: atual.modalidade_id })

    // Regra 3: se professor_id for informado (e não nulo), precisa ser um usuário com papel professor
    if (turma.professor_id !== null) {
      await validarProfessorId(turma.professor_id)
    }

    // Não dá para reduzir as vagas abaixo do número de alunos já inscritos
    if (turma.vagas < atual.vagas_ocupadas) {
      throw criarErro(
        `A turma já tem ${atual.vagas_ocupadas} inscrições ativas; as vagas não podem ser menores que isso`,
        409
      )
    }

    turma.professor = turma.professor.trim()

    const atualizada = await repositorio.update(id, turma)
    return formatar(atualizada)
  },

  async delete(id) {
    const turma = await repositorio.show(id)

    if (!turma) {
      throw criarErro("Turma não encontrada", 404)
    }

    // Regra 8: turma com inscrições ativas não pode ser removida
    if (turma.vagas_ocupadas > 0) {
      throw criarErro(
        `A turma possui ${turma.vagas_ocupadas} inscrição(ões) ativa(s) e não pode ser removida`,
        409
      )
    }

    return repositorio.delete(id)
  },

  // Lista de chamada: os alunos com inscrição ativa
  async inscricoes(id, usuarioAutenticado) {
    const turma = await repositorio.show(id)

    if (!turma) {
      throw criarErro("Turma não encontrada", 404)
    }

    // Regra de posse: professor só acessa inscrições das próprias turmas
    if (usuarioAutenticado.papel === "professor" && turma.professor_id !== usuarioAutenticado.id) {
      throw criarErro("Você não tem permissão para consultar as inscrições desta turma", 403)
    }

    return inscricoesServico.index({ turmaId: id, ativa: true }, usuarioAutenticado)
  }
}

// --- Funções internas ---

async function validarProfessorId(professorId) {
  if (!Number.isInteger(professorId)) {
    throw criarErro("O professor_id deve ser um número inteiro", 400)
  }

  const usuario = await usuariosRepositorio.show(professorId)
  if (!usuario || usuario.papel !== "professor") {
    throw criarErro("O professor_id deve pertencer a um usuário com papel professor", 400)
  }
}

function validar(turma) {
  // Regra 6: só os sete dias, por extenso e em minúsculas
  if (!DIAS_DA_SEMANA.includes(turma.dia_semana)) {
    throw criarErro(`O dia da semana deve ser um destes: ${DIAS_DA_SEMANA.join(", ")}`, 400)
  }

  if (typeof turma.horario !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(turma.horario)) {
    throw criarErro("O horário é obrigatório e deve estar no formato HH:MM", 400)
  }

  // Regra 5: vagas inteiro maior que zero
  if (!Number.isInteger(turma.vagas) || turma.vagas <= 0) {
    throw criarErro("O número de vagas deve ser um inteiro maior que zero", 400)
  }

  if (typeof turma.professor !== "string" || turma.professor.trim().length < 2) {
    throw criarErro("O professor é obrigatório", 400)
  }

  if (turma.professor_id !== null && !Number.isInteger(turma.professor_id)) {
    throw criarErro("O professor_id deve ser um número inteiro ou nulo", 400)
  }

  if (!Number.isInteger(turma.modalidade_id)) {
    throw criarErro("O modalidade_id é obrigatório e deve ser um número inteiro", 400)
  }
}

function formatar(linha) {
  return {
    id: linha.id,
    diaSemana: linha.dia_semana,
    horario: linha.horario,
    professor: linha.professor,
    professorId: linha.professor_id,
    vagas: linha.vagas,
    vagasOcupadas: linha.vagas_ocupadas,
    vagasLivres: linha.vagas - linha.vagas_ocupadas,
    modalidade: { id: linha.modalidade_id, nome: linha.modalidade_nome }
  }
}
