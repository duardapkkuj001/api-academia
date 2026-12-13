// src/services/relatorios.service.js
const repositorio = require("../repositories/relatorios.repository")

module.exports = {
  async alunosPorModalidade() {
    const linhas = await repositorio.alunosPorModalidade()

    return linhas.map(function(linha) {
      return {
        modalidade: { id: linha.id, nome: linha.nome },
        totalAlunos: linha.total_alunos
      }
    })
  },

  async ocupacao() {
    const linhas = await repositorio.ocupacao()

    return linhas.map(function(linha) {
      return {
        turma: {
          id: linha.id,
          diaSemana: linha.dia_semana,
          horario: linha.horario,
          modalidade: linha.modalidade_nome
        },
        vagas: linha.vagas,
        vagasOcupadas: linha.vagas_ocupadas,
        vagasLivres: linha.vagas - linha.vagas_ocupadas
      }
    })
  }
}
