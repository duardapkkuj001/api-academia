// src/services/usuarios.service.js
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const config = require("../config")
const repositorio = require("../repositories/usuarios.repository")
const inscricoesServico = require("./inscricoes.service")
const { criarErro } = require("./erros")

const PAPEIS_VALIDOS = ["aluno", "professor", "coordenador"]
const SALT_ROUNDS = 10

module.exports = {
  async index() {
    const linhas = await repositorio.index()
    return linhas.map(formatar)
  },

  async show(id) {
    const usuario = await repositorio.show(id)

    if (!usuario) {
      throw criarErro("Usuário não encontrado", 404)
    }

    return formatar(usuario)
  },

  async registrar(dados) {
    const usuario = {
      nome: dados.nome,
      email: dados.email,
      matricula: dados.matricula
    }

    validarCadastro(usuario, dados.senha)
    normalizar(usuario)

    // Regra: e-mail e matrícula não podem se repetir
    const mesmoEmail = await repositorio.buscarPorEmail(usuario.email)
    if (mesmoEmail) {
      throw criarErro("Já existe um usuário com este e-mail", 409)
    }

    const mesmaMatricula = await repositorio.buscarPorMatricula(usuario.matricula)
    if (mesmaMatricula) {
      throw criarErro("Já existe um usuário com esta matrícula", 409)
    }

    const senha_hash = await bcrypt.hash(dados.senha, SALT_ROUNDS)

    // O papel nunca é lido do corpo: todo cadastro nasce como "aluno"
    const criado = await repositorio.create({
      ...usuario,
      senha_hash,
      papel: "aluno"
    })

    return formatar(criado)
  },

  async entrar(dados) {
    const email = typeof dados.email === "string" ? dados.email.trim().toLowerCase() : ""
    const senha = typeof dados.senha === "string" ? dados.senha : ""

    if (!email || !senha) {
      throw criarErro("E-mail ou senha inválidos", 401)
    }

    const usuario = await repositorio.buscarComSenhaPorEmail(email)

    // Mesma mensagem para e-mail inexistente ou senha errada
    if (!usuario || !usuario.senha_hash) {
      throw criarErro("E-mail ou senha inválidos", 401)
    }

    const senhaConfere = await bcrypt.compare(senha, usuario.senha_hash)
    if (!senhaConfere) {
      throw criarErro("E-mail ou senha inválidos", 401)
    }

    const token = jwt.sign(
      {
        sub: String(usuario.id),
        papel: usuario.papel
      },
      config.jwtSegredo,
      { expiresIn: config.jwtExpiracao }
    )

    return {
      token,
      usuario: formatar(usuario)
    }
  },

  async update(id, dados) {
    const atual = await repositorio.show(id)

    if (!atual) {
      throw criarErro("Usuário não encontrado", 404)
    }

    // Campos não enviados mantêm o valor atual
    const usuario = {
      nome: dados.nome !== undefined ? dados.nome : atual.nome,
      email: dados.email !== undefined ? dados.email : atual.email,
      matricula: dados.matricula !== undefined ? dados.matricula : atual.matricula
    }

    validarDadosBasicos(usuario)
    normalizar(usuario)

    // Ignorando o próprio usuário
    const mesmoEmail = await repositorio.buscarPorEmail(usuario.email)
    if (mesmoEmail && mesmoEmail.id !== id) {
      throw criarErro("Já existe um usuário com este e-mail", 409)
    }

    const mesmaMatricula = await repositorio.buscarPorMatricula(usuario.matricula)
    if (mesmaMatricula && mesmaMatricula.id !== id) {
      throw criarErro("Já existe um usuário com esta matrícula", 409)
    }

    const atualizado = await repositorio.update(id, usuario)
    return formatar(atualizado)
  },

  async alterarPapel(id, papel, usuarioAutenticado) {
    if (!PAPEIS_VALIDOS.includes(papel)) {
      throw criarErro(`O papel deve ser um destes: ${PAPEIS_VALIDOS.join(", ")}`, 400)
    }

    // Regra 6: Um coordenador não pode alterar o próprio papel
    if (usuarioAutenticado.id === id) {
      throw criarErro("Você não pode alterar o próprio papel", 403)
    }

    const atual = await repositorio.show(id)
    if (!atual) {
      throw criarErro("Usuário não encontrado", 404)
    }

    const atualizado = await repositorio.update(id, { papel })
    return formatar(atualizado)
  },

  async delete(id) {
    const usuario = await repositorio.show(id)

    if (!usuario) {
      throw criarErro("Usuário não encontrado", 404)
    }

    return repositorio.delete(id)
  },

  // Turmas em que o aluno está inscrito no momento
  async inscricoes(id, usuarioAutenticado) {
    // Regra de posse: aluno só consulta as próprias inscrições; coordenador consulta qualquer uma
    if (usuarioAutenticado.papel === "aluno" && usuarioAutenticado.id !== id) {
      throw criarErro("Você não tem permissão para consultar as inscrições de outro aluno", 403)
    }

    const usuario = await repositorio.show(id)

    if (!usuario) {
      throw criarErro("Usuário não encontrado", 404)
    }

    return inscricoesServico.index({ usuarioId: id, ativa: true }, usuarioAutenticado)
  }
}

// --- Funções internas ---

function validarDadosBasicos(usuario) {
  if (typeof usuario.nome !== "string" || usuario.nome.trim().length < 2) {
    throw criarErro("O nome é obrigatório e deve ter ao menos 2 caracteres", 400)
  }

  if (typeof usuario.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuario.email.trim())) {
    throw criarErro("O e-mail é obrigatório e deve ser válido", 400)
  }

  if (typeof usuario.matricula !== "string" || usuario.matricula.trim() === "") {
    throw criarErro("A matrícula é obrigatória", 400)
  }
}

function validarCadastro(usuario, senha) {
  validarDadosBasicos(usuario)

  if (typeof senha !== "string" || senha.length < 8) {
    throw criarErro("A senha é obrigatória e deve ter ao menos 8 caracteres", 400)
  }
}

function normalizar(usuario) {
  usuario.nome = usuario.nome.trim()
  usuario.email = usuario.email.trim().toLowerCase()
  usuario.matricula = usuario.matricula.trim()
}

function formatar(linha) {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    matricula: linha.matricula,
    papel: linha.papel,
    criadoEm: linha.criado_em
  }
}
