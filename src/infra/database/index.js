// src/infra/database/index.js
const knex = require("knex")
const configuracao = require("../../../knexfile")

const db = knex(configuracao.development)

module.exports = db
