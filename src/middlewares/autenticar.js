// src/middlewares/autenticar.js
const jwt = require("jsonwebtoken")
const config = require("../config")
const { criarErro } = require("../services/erros")

function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization

  if (!cabecalho) {
    return next(criarErro("Token de autenticação não fornecido", 401))
  }

  const partes = cabecalho.split(" ")

  if (partes.length !== 2 || partes[0] !== "Bearer" || !partes[1]) {
    return next(criarErro("Formato de token inválido", 401))
  }

  const token = partes[1]

  try {
    const payload = jwt.verify(token, config.jwtSegredo)

    req.usuario = {
      id: Number(payload.sub),
      sub: payload.sub,
      papel: payload.papel
    }

    return next()
  } catch (erro) {
    return next(criarErro("Token inválido ou expirado", 401))
  }
}

module.exports = autenticar
