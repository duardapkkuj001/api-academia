// src/controllers/modalidades.controller.js
const servico = require("../services/modalidades.service")

module.exports = {
  async index(req, res, next) {
    try {
      res.json(await servico.index())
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
      res.json(await servico.update(Number(req.params.id), req.body || {}))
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

  async turmas(req, res, next) {
    try {
      res.json(await servico.turmas(Number(req.params.id)))
    } catch (erro) {
      next(erro)
    }
  }
}
