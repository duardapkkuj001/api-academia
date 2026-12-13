// src/routes/relatorios.routes.js
const express = require("express")
const controller = require("../controllers/relatorios.controller")
const autenticar = require("../middlewares/autenticar")
const permitir = require("../middlewares/permitir")

const rotas = express.Router()

rotas.get("/alunos-por-modalidade", autenticar, permitir("coordenador"), controller.alunosPorModalidade)
rotas.get("/ocupacao", autenticar, permitir("coordenador"), controller.ocupacao)

module.exports = rotas
