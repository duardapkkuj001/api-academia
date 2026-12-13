// src/routes/modalidades.routes.js
const express = require("express")
const controller = require("../controllers/modalidades.controller")
const autenticar = require("../middlewares/autenticar")
const permitir = require("../middlewares/permitir")

const rotas = express.Router()

// Consultas públicas
rotas.get("/", controller.index)
rotas.get("/:id", controller.show)
rotas.get("/:id/turmas", controller.turmas)

// Alterações restritas ao coordenador
rotas.post("/", autenticar, permitir("coordenador"), controller.create)
rotas.put("/:id", autenticar, permitir("coordenador"), controller.update)
rotas.delete("/:id", autenticar, permitir("coordenador"), controller.delete)

module.exports = rotas
