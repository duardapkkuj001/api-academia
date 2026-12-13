// src/routes/index.js
const express = require("express")
const usuariosRoutes = require("./usuarios.routes")
const modalidadesRoutes = require("./modalidades.routes")
const turmasRoutes = require("./turmas.routes")
const inscricoesRoutes = require("./inscricoes.routes")
const relatoriosRoutes = require("./relatorios.routes")

const rotas = express.Router()

rotas.use("/usuarios", usuariosRoutes)
rotas.use("/modalidades", modalidadesRoutes)
rotas.use("/turmas", turmasRoutes)
rotas.use("/inscricoes", inscricoesRoutes)
rotas.use("/relatorios", relatoriosRoutes)

module.exports = rotas
