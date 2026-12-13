// server.js
const config = require("./src/config")
const app = require("./src/app")

app.listen(config.porta, () => {
  console.log("Servidor rodando em http://localhost:" + config.porta)
})
