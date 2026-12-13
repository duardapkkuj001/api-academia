// src/routes/turmas.routes.js
const express = require("express")
const controller = require("../controllers/turmas.controller")
const autenticar = require("../middlewares/autenticar")
const permitir = require("../middlewares/permitir")

const rotas = express.Router()

// Consultas públicas
rotas.get("/", controller.index)
rotas.get("/:id", controller.show)

// Criação e remoção restritas ao coordenador
rotas.post("/", autenticar, permitir("coordenador"), controller.create)
rotas.delete("/:id", autenticar, permitir("coordenador"), controller.delete)

// Atualização e lista de chamada: professor (própria turma) ou coordenador
rotas.put("/:id", autenticar, permitir("professor", "coordenador"), controller.update)
rotas.get("/:id/inscricoes", autenticar, permitir("professor", "coordenador"), controller.inscricoes)

module.exports = rotas
