// src/controllers/turmas.controller.js
const servico = require("../services/turmas.service")

module.exports = {
  async index(req, res, next) {
    try {
      // Query strings chegam sempre como texto
      const filtros = {
        modalidadeId: req.query.modalidade ? Number(req.query.modalidade) : undefined,
        dia: req.query.dia,
        comVagas: req.query.comVagas === "true"
      }

      res.json(await servico.index(filtros))
    } catch (erro) {
      next(erro)
    }
  },

  async show(req, res, next) {
    try {
      res.json(await servico.show(Number(req.params.id)))
    } catch (erro) {
      next(erro)
    }
  },

  async create(req, res, next) {
    try {
      const criado = await servico.create(req.body || {})
      res.status(201).json(criado)
    } catch (erro) {
      next(erro)
    }
  },

  async update(req, res, next) {
    try {
      res.json(await servico.update(Number(req.params.id), req.body || {}, req.usuario))
    } catch (erro) {
      next(erro)
    }
  },

  async delete(req, res, next) {
    try {
      await servico.delete(Number(req.params.id))

      // 204 = deu certo e não há corpo para devolver
      res.status(204).send()
    } catch (erro) {
      next(erro)
    }
  },

  async inscricoes(req, res, next) {
    try {
      res.json(await servico.inscricoes(Number(req.params.id), req.usuario))
    } catch (erro) {
      next(erro)
    }
  }
}
