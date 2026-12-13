// src/routes/inscricoes.routes.js
const express = require("express")
const controller = require("../controllers/inscricoes.controller")
const autenticar = require("../middlewares/autenticar")
const permitir = require("../middlewares/permitir")

const rotas = express.Router()

rotas.get("/", autenticar, permitir("aluno", "professor", "coordenador"), controller.index)
rotas.get("/:id", autenticar, permitir("aluno", "professor", "coordenador"), controller.show)
rotas.post("/", autenticar, permitir("aluno"), controller.create)
rotas.patch("/:id/cancelamento", autenticar, permitir("aluno", "coordenador"), controller.cancelar)

module.exports = rotas
