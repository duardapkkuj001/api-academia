// src/middlewares/permitir.js
const { criarErro } = require("../services/erros")

function permitir(...papeis) {
  return function(req, res, next) {
    if (!req.usuario) {
      return next(criarErro("Usuário não autenticado", 401))
    }

    if (!papeis.includes(req.usuario.papel)) {
      return next(criarErro("Acesso negado para o seu perfil", 403))
    }

    return next()
  }
}

module.exports = permitir
