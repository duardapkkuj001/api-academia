// src/infra/database/seeds/001_dados_iniciais.js
const bcrypt = require("bcrypt")

exports.seed = async function(knex) {
  // Apaga na ordem INVERSA da criação (quem tem FK sai primeiro)
  await knex("inscricoes").del()
  await knex("turmas").del()
  await knex("modalidades").del()
  await knex("usuarios").del()

  // Zera o autoincremento para os ids começarem em 1 de novo
  await knex("sqlite_sequence").del()

  const senhaPadraoHash = await bcrypt.hash("senha123", 10)

  await knex("usuarios").insert([
    // Alunos (1 a 10)
    { id: 1, nome: "Ana Beatriz Souza", email: "ana.souza@escola.edu.br", matricula: "2026001", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 2, nome: "Bruno Carvalho", email: "bruno.carvalho@escola.edu.br", matricula: "2026002", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 3, nome: "Camila Rocha", email: "camila.rocha@escola.edu.br", matricula: "2026003", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 4, nome: "Daniel Pereira", email: "daniel.pereira@escola.edu.br", matricula: "2026004", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 5, nome: "Eduarda Lima", email: "eduarda.lima@escola.edu.br", matricula: "2026005", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 6, nome: "Felipe Nogueira", email: "felipe.nogueira@escola.edu.br", matricula: "2026006", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 7, nome: "Gabriela Martins", email: "gabriela.martins@escola.edu.br", matricula: "2026007", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 8, nome: "Henrique Barros", email: "henrique.barros@escola.edu.br", matricula: "2026008", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 9, nome: "Isabela Freitas", email: "isabela.freitas@escola.edu.br", matricula: "2026009", senha_hash: senhaPadraoHash, papel: "aluno" },
    { id: 10, nome: "João Pedro Ramos", email: "joao.ramos@escola.edu.br", matricula: "2026010", senha_hash: senhaPadraoHash, papel: "aluno" },

    // Professores (11 a 14)
    { id: 11, nome: "Ricardo Menezes", email: "ricardo.menezes@escola.edu.br", matricula: "PROF001", senha_hash: senhaPadraoHash, papel: "professor" },
    { id: 12, nome: "Marina Alves", email: "marina.alves@escola.edu.br", matricula: "PROF002", senha_hash: senhaPadraoHash, papel: "professor" },
    { id: 13, nome: "Paulo Ferraz", email: "paulo.ferraz@escola.edu.br", matricula: "PROF003", senha_hash: senhaPadraoHash, papel: "professor" },
    { id: 14, nome: "Akemi Tanaka", email: "akemi.tanaka@escola.edu.br", matricula: "PROF004", senha_hash: senhaPadraoHash, papel: "professor" },

    // Coordenador (15)
    { id: 15, nome: "Carlos Eduardo Mendes", email: "coordenacao@escola.edu.br", matricula: "COORD001", senha_hash: senhaPadraoHash, papel: "coordenador" }
  ])

  await knex("modalidades").insert([
    { id: 1, nome: "Futsal", descricao: "Treino de fundamentos e jogo coletivo na quadra coberta" },
    { id: 2, nome: "Vôlei", descricao: "Saque, recepção, levantamento e ataque" },
    { id: 3, nome: "Natação", descricao: "Aulas na piscina semiolímpica, do básico ao crawl" },
    { id: 4, nome: "Judô", descricao: "Técnicas de queda, imobilização e preparação para faixas" },
    { id: 5, nome: "Xadrez", descricao: "Aberturas, táticas e preparação para torneios escolares" }
  ])

  await knex("turmas").insert([
    { id: 1, dia_semana: "segunda", horario: "07:30", vagas: 20, professor: "Ricardo Menezes", professor_id: 11, modalidade_id: 1 },
    { id: 2, dia_semana: "quarta", horario: "17:00", vagas: 20, professor: "Ricardo Menezes", professor_id: 11, modalidade_id: 1 },
    { id: 3, dia_semana: "terça", horario: "18:00", vagas: 18, professor: "Marina Alves", professor_id: 12, modalidade_id: 2 },
    { id: 4, dia_semana: "quinta", horario: "18:00", vagas: 3, professor: "Marina Alves", professor_id: 12, modalidade_id: 2 },
    { id: 5, dia_semana: "segunda", horario: "14:00", vagas: 12, professor: "Paulo Ferraz", professor_id: 13, modalidade_id: 3 },
    { id: 6, dia_semana: "sexta", horario: "09:00", vagas: 12, professor: "Paulo Ferraz", professor_id: 13, modalidade_id: 3 },
    { id: 7, dia_semana: "terça", horario: "15:30", vagas: 15, professor: "Akemi Tanaka", professor_id: 14, modalidade_id: 4 },
    { id: 8, dia_semana: "sábado", horario: "10:00", vagas: 15, professor: "Akemi Tanaka", professor_id: 14, modalidade_id: 4 }
  ])

  // A turma 4 (vôlei de quinta) fica lotada: 3 vagas, 3 ativas.
  // A inscrição 16 já vem cancelada, para testar a regra 4.
  await knex("inscricoes").insert([
    { id: 1, usuario_id: 1, turma_id: 1 },
    { id: 2, usuario_id: 2, turma_id: 1 },
    { id: 3, usuario_id: 3, turma_id: 1 },
    { id: 4, usuario_id: 4, turma_id: 2 },
    { id: 5, usuario_id: 5, turma_id: 3 },
    { id: 6, usuario_id: 6, turma_id: 3 },
    { id: 7, usuario_id: 7, turma_id: 4 },
    { id: 8, usuario_id: 8, turma_id: 4 },
    { id: 9, usuario_id: 9, turma_id: 4 },
    { id: 10, usuario_id: 10, turma_id: 5 },
    { id: 11, usuario_id: 1, turma_id: 5 },
    { id: 12, usuario_id: 2, turma_id: 6 },
    { id: 13, usuario_id: 3, turma_id: 7 },
    { id: 14, usuario_id: 4, turma_id: 7 },
    { id: 15, usuario_id: 5, turma_id: 8 }
  ])

  // Inserida à parte: num insert de várias linhas, se UMA linha tem a
  // coluna "ativa", as que não têm recebem NULL (por causa do
  // useNullAsDefault) em vez do valor padrão true
  await knex("inscricoes").insert({ id: 16, usuario_id: 6, turma_id: 8, ativa: false })
}
