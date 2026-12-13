# API Academia Escolar

API REST para organizar as inscrições nas turmas da academia da escola: modalidades, turmas com vagas limitadas, alunos, professores, coordenação e inscrições autenticadas via JWT.

Node.js + Express + SQLite (Knex), organizada em camadas: **rota → middlewares → controller → serviço → repositório**.

## Estrutura

```
api-academia/
  src/
    controllers/        recebem a requisição e devolvem o status
    middlewares/        autenticar.js (JWT) e permitir.js (controle de papéis)
    services/           regras de negócio, posse, vagas, validações e autenticação
    repositories/       únicas consultas ao banco (Knex)
    routes/             express.Router de cada recurso + index.js
    infra/database/
      migrations/       criação e evolução das tabelas, em ordem de dependência
      seeds/            dados iniciais com usuários dos três papéis
      index.js          conexão com o banco
    app.js              middlewares, rotas, 404 e erro centralizado
    config.js           leitura centralizada das variáveis de ambiente (.env)
  .env                  variáveis de ambiente locais (fora do Git)
  .env.example          modelo de variáveis de ambiente
  server.js             sobe o servidor
  knexfile.js           configuração do Knex (com PRAGMA foreign_keys = ON)
```

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto (baseado em `.env.example`):

```env
PORTA=3000
JWT_SEGREDO=troque-este-valor
JWT_EXPIRACAO=1h
```

## Como rodar

Requer Node.js 18 ou superior.

```bash
npm install
npm run migrate
npm run seed
npm run dev
```

O servidor sobe em `http://localhost:3000`. Para desfazer as migrations: `npm run rollback`.

## Credenciais da Seed

Todos os usuários criados pela seed possuem a mesma senha padrão: **`senha123`**.

| Papel | Nome | E-mail | Matrícula |
| :--- | :--- | :--- | :--- |
| **aluno** | Ana Beatriz Souza | `ana.souza@escola.edu.br` | `2026001` |
| **aluno** | Bruno Carvalho | `bruno.carvalho@escola.edu.br` | `2026002` |
| **professor** | Ricardo Menezes (turmas 1 e 2) | `ricardo.menezes@escola.edu.br` | `PROF001` |
| **professor** | Marina Alves (turmas 3 e 4) | `marina.alves@escola.edu.br` | `PROF002` |
| **coordenador** | Carlos Eduardo Mendes | `coordenacao@escola.edu.br` | `COORD001` |

A seed cria 5 modalidades (Xadrez fica **sem turmas**), 8 turmas vinculadas aos professores, 10 alunos, 4 professores, 1 coordenador e 16 inscrições. A turma **4** (vôlei de quinta) está **lotada** e a inscrição **16** já está **cancelada**, o que facilita testar os erros `409`.

## Regras de negócio e controle de acesso

| Regra | Status |
| :--- | :--- |
| Token ausente, inválido ou expirado / credenciais erradas no login | `401` |
| Usuário autenticado sem permissão para a ação ou registro de outra pessoa | `403` |
| Senha com menos de 8 caracteres no registro | `400` |
| `professor_id` inválido ou de usuário que não tem papel `professor` | `400` |
| Papel inválido em `PATCH /api/usuarios/:id/papel` | `400` |
| Professor tentando alterar `professor_id` da própria turma | `403` |
| Coordenador tentando alterar o próprio papel | `403` |
| Turma sem vaga | `409` |
| Aluno com inscrição ativa repetida na mesma turma | `409` |
| Cancelar inscrição já cancelada | `409` |
| `vagas` que não seja inteiro maior que zero | `400` |
| `dia_semana` fora de: domingo, segunda, terça, quarta, quinta, sexta, sábado | `400` |
| Remover modalidade com turmas | `409` |
| Remover turma com inscrições ativas | `409` |
| E-mail ou matrícula repetidos | `409` |
| `:id` inexistente | `404` |

Cancelar uma inscrição só marca `ativa = false`: o registro nunca é apagado.

## Exemplos de chamada por papel

### 1. Autenticação (Público)

Registrar novo aluno (nasce sempre com papel `aluno`):

```bash
curl -X POST http://localhost:3000/api/usuarios/registrar   -H "Content-Type: application/json"   -d '{"nome":"Lara Teixeira","email":"lara@escola.edu.br","matricula":"2026011","senha":"password123"}'
```

Fazer login e obter o token JWT:

```bash
curl -X POST http://localhost:3000/api/usuarios/entrar   -H "Content-Type: application/json"   -d '{"email":"ana.souza@escola.edu.br","senha":"senha123"}'
```

### 2. Exemplo com token de Aluno (`TOKEN_ALUNO`)

Consultar próprio perfil, inscrever-se em uma turma (enviando apenas `turma_id`) e listar/cancelar as próprias inscrições:

```bash
curl http://localhost:3000/api/usuarios/eu   -H "Authorization: Bearer $TOKEN_ALUNO"

curl -X POST http://localhost:3000/api/inscricoes   -H "Content-Type: application/json"   -H "Authorization: Bearer $TOKEN_ALUNO"   -d '{"turma_id":2}'

curl http://localhost:3000/api/inscricoes   -H "Authorization: Bearer $TOKEN_ALUNO"

curl -X PATCH http://localhost:3000/api/inscricoes/1/cancelamento   -H "Authorization: Bearer $TOKEN_ALUNO"
```

### 3. Exemplo com token de Professor (`TOKEN_PROFESSOR`)

Consultar a lista de chamada de uma turma própria e atualizar horário/vagas da própria turma:

```bash
curl http://localhost:3000/api/turmas/1/inscricoes   -H "Authorization: Bearer $TOKEN_PROFESSOR"

curl -X PUT http://localhost:3000/api/turmas/1   -H "Content-Type: application/json"   -H "Authorization: Bearer $TOKEN_PROFESSOR"   -d '{"horario":"08:00","vagas":22}'
```

### 4. Exemplo com token de Coordenador (`TOKEN_COORDENADOR`)

Promover um usuário para professor, criar uma nova turma vinculada ao professor e consultar relatórios:

```bash
curl -X PATCH http://localhost:3000/api/usuarios/11/papel   -H "Content-Type: application/json"   -H "Authorization: Bearer $TOKEN_COORDENADOR"   -d '{"papel":"professor"}'

curl -X POST http://localhost:3000/api/turmas   -H "Content-Type: application/json"   -H "Authorization: Bearer $TOKEN_COORDENADOR"   -d '{"dia_semana":"quarta","horario":"16:00","vagas":10,"professor":"Ricardo Menezes","professor_id":11,"modalidade_id":5}'

curl http://localhost:3000/api/relatorios/ocupacao   -H "Authorization: Bearer $TOKEN_COORDENADOR"
```

## Formato das respostas

`GET /api/turmas/4`:

```json
{
  "id": 4,
  "diaSemana": "quinta",
  "horario": "18:00",
  "professor": "Marina Alves",
  "professorId": 12,
  "vagas": 3,
  "vagasOcupadas": 3,
  "vagasLivres": 0,
  "modalidade": { "id": 2, "nome": "Vôlei" }
}
```

Erros sempre no formato `{ "erro": "mensagem" }`.
