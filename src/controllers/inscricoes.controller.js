// src/controllers/inscricoes.controller.js
const servico = require("../services/inscricoes.service")

module.exports = {
  async index(req, res, next) {
    try {
      // ?ativa=true / ?ativa=false; qualquer outro valor não filtra
      let ativa
      if (req.query.ativa === "true") ativa = true
      if (req.query.ativa === "false") ativa = false

      const filtros = {
        ativa,
        turmaId: req.query.turma ? Number(req.query.turma) : undefined,
        usuarioId: req.query.usuario ? Number(req.query.usuario) : undefined
      }

      res.json(await servico.index(filtros, req.usuario))
    } catch (erro) {
      next(erro)
    }
  },

  async show(req, res, next) {
    try {
      res.json(await servico.show(Number(req.params.id), req.usuario))
    } catch (erro) {
      next(erro)
    }
  },

  async create(req, res, next) {
    try {
      const inscricao = await servico.create(req.body || {}, req.usuario)
      res.status(201).json(inscricao)
    } catch (erro) {
      next(erro)
    }
  },

  async cancelar(req, res, next) {
    try {
      res.json(await servico.cancelar(Number(req.params.id), req.usuario))
    } catch (erro) {
      next(erro)
    }
  }
}
