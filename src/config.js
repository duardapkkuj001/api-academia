// src/config.js
require("dotenv").config()

module.exports = {
  porta: Number(process.env.PORTA || process.env.PORT || 3000),
  jwtSegredo: process.env.JWT_SEGREDO || "troque-este-valor",
  jwtExpiracao: process.env.JWT_EXPIRACAO || "1h"
}
