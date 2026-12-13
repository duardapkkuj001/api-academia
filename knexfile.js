// knexfile.js
const path = require("path")

module.exports = {
  development: {
    client: "sqlite3",

    connection: {
      filename: path.resolve(__dirname, "src", "infra", "database", "academia.sqlite")
    },

    migrations: {
      directory: path.resolve(__dirname, "src", "infra", "database", "migrations")
    },

    seeds: {
      directory: path.resolve(__dirname, "src", "infra", "database", "seeds")
    },

    useNullAsDefault: true,

    // Sem isso o SQLite ignora as chaves estrangeiras
    pool: {
      afterCreate: function(conexao, callback) {
        conexao.run("PRAGMA foreign_keys = ON", callback)
      }
    }
  }
}
