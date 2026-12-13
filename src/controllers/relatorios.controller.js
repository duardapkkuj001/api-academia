// src/controllers/relatorios.controller.js
const servico = require("../services/relatorios.service")

module.exports = {
  async alunosPorModalidade(req, res, next) {
    try {
      res.json(await servico.alunosPorModalidade())
    } catch (erro) {
      next(erro)
    }
  },

  async ocupacao(req, res, next) {
    try {
      res.json(await servico.ocupacao())
    } catch (erro) {
      next(erro)
    }
  }
}
