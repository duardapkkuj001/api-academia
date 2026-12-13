// src/routes/usuarios.routes.js
const express = require("express")
const controller = require("../controllers/usuarios.controller")
const autenticar = require("../middlewares/autenticar")
const permitir = require("../middlewares/permitir")

const rotas = express.Router()

// Rotas públicas de autenticação
rotas.post("/registrar", controller.registrar)
rotas.post("/entrar", controller.entrar)

// /eu precisa vir ANTES de /:id no Express
rotas.get("/eu", autenticar, controller.eu)

// Rotas administrativas (apenas coordenador)
rotas.get("/", autenticar, permitir("coordenador"), controller.index)
rotas.get("/:id", autenticar, permitir("coordenador"), controller.show)
rotas.put("/:id", autenticar, permitir("coordenador"), controller.update)
rotas.delete("/:id", autenticar, permitir("coordenador"), controller.delete)
rotas.patch("/:id/papel", autenticar, permitir("coordenador"), controller.alterarPapel)

// Inscrições do usuário (aluno próprio ou coordenador)
rotas.get("/:id/inscricoes", autenticar, permitir("aluno", "coordenador"), controller.inscricoes)

module.exports = rotas
