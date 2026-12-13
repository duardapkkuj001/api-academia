// src/controllers/usuarios.controller.js
const servico = require("../services/usuarios.service")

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

  async eu(req, res, next) {
    try {
      res.json(await servico.show(req.usuario.id))
    } catch (erro) {
      next(erro)
    }
  },

  async registrar(req, res, next) {
    try {
      const criado = await servico.registrar(req.body || {})
      res.status(201).json(criado)
    } catch (erro) {
      next(erro)
    }
  },

  async entrar(req, res, next) {
    try {
      const resultado = await servico.entrar(req.body || {})
      res.json(resultado)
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

  async alterarPapel(req, res, next) {
    try {
      const { papel } = req.body || {}
      res.json(await servico.alterarPapel(Number(req.params.id), papel, req.usuario))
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
