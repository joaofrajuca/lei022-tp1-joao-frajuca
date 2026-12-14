# TP5 — Segurança Aplicacional

**Unidade Curricular:** LEI022 — Laboratório de Desenvolvimento de Software
**Aluno:** João Frajuca
**Número:** 240001499
**Ano letivo:** 2026/2027

## 1. Introdução

Este trabalho corresponde à quinta etapa do desenvolvimento da aplicação iniciada no TP1 e continuada nos TP2, TP3 e TP4.

O objetivo consiste em reforçar a segurança da aplicação full-stack, integrando mecanismos de autenticação, autorização, controlo de acesso por função e propriedade dos recursos, proteção dos endpoints da API e mitigação de vulnerabilidades.

A aplicação mantém a arquitetura desenvolvida anteriormente, utilizando uma API REST em Node.js e Express, persistência em PostgreSQL através do Prisma ORM e uma interface web em React.

## 2. Tecnologias utilizadas

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- GraphQL
- JSON Web Token (JWT)
- bcryptjs

### Frontend
- React
- Vite
- JavaScript
- React Router DOM
- HTML e CSS

### Segurança e testes
- JWT para autenticação
- bcrypt para hashing de passwords
- CORS
- express-rate-limit
- Postman
- Prisma Studio
- ESLint
- Git e GitHub

## 3. Estrutura e persistência

A aplicação utiliza uma base de dados PostgreSQL denominada `vinis_db`.

A ligação à base de dados é configurada através da variável de ambiente `DATABASE_URL`, definida no ficheiro `.env` do backend.

O Prisma ORM é utilizado para executar as operações sobre a base de dados.

O modelo inclui as seguintes entidades:

- **User:** representa os utilizadores registados, incluindo email, hash da password e função.
- **Item:** representa os itens da aplicação e inclui a relação com o utilizador proprietário.
- **Artist:** representa os artistas.
- **Vinil:** representa os vinis existentes na coleção.

### Relações

Foi mantida a relação de um para muitos entre artistas e vinis:

- Um artista pode estar associado a vários vinis.
- Cada vinil está associado a um único artista.

Foi também introduzida uma relação entre utilizadores e Items:

- Um utilizador pode possuir vários Items.
- Cada Item está associado ao respetivo proprietário através do campo `ownerId`.

As relações utilizam chaves estrangeiras e restrições de integridade na base de dados.

## 4. Autenticação e gestão de utilizadores

### Registo

Foi implementado um mecanismo de registo de utilizadores através do endpoint:

`POST /api/auth/register`

O registo recebe um email e uma password.

O email é normalizado antes de ser guardado, evitando duplicações provocadas por diferenças entre maiúsculas e minúsculas.

A password é validada no servidor e armazenada exclusivamente através de hashing com bcrypt, utilizando um fator de custo de 12.

A função de utilizador é atribuída pelo servidor, sendo definida por defeito como `USER`. Não é permitido ao utilizador escolher a própria função durante o registo.

### Login

O início de sessão é realizado através de:

`POST /api/auth/login`

O servidor verifica as credenciais e, em caso de sucesso, emite um token JWT.

Em caso de falha, é devolvida uma mensagem genérica de credenciais inválidas, evitando revelar se determinado email está ou não registado.

### JWT

Foi escolhido o mecanismo de autenticação baseado em JSON Web Tokens (JWT), por se adequar à arquitetura REST da aplicação.

O token:
- É assinado utilizando o algoritmo HS256.
- Tem uma validade de uma hora.
- Inclui apenas os dados necessários à identificação e autorização do utilizador, nomeadamente o identificador e a função.
- É validado pelo backend através de middleware em cada pedido protegido.

O segredo utilizado para assinar os tokens é configurado através da variável de ambiente `JWT_SECRET`.

### Logout

A interface disponibiliza uma opção visível para terminar sessão.

Ao terminar sessão, o token e os dados do utilizador são removidos do `sessionStorage` do navegador.

Os tokens emitidos continuam sujeitos à sua validade máxima de uma hora, não existindo um mecanismo adicional de revogação individual.

## 5. Autorização e controlo de acesso

A aplicação implementa controlo de acesso baseado em funções (RBAC), com dois papéis:

- `USER`: utilizador normal.
- `ADMIN`: administrador.

A autorização é imposta no backend. A interface React adapta a apresentação dos elementos, mas não substitui a validação de permissões realizada pela API.

### Matriz de permissões

| Operação | USER | ADMIN |
|---|---|---|
| Consultar vinis | Sim | Sim |
| Criar vinis | Não | Sim |
| Editar vinis | Não | Sim |
| Eliminar vinis | Não | Sim |
| Consultar Items públicos | Sim | Sim |
| Criar Items | Sim | Sim |
| Consultar os próprios Items | Sim | Sim |
| Editar os próprios Items | Sim | Sim |
| Eliminar os próprios Items | Sim | Sim |
| Consultar Items de outros utilizadores | Não | Não |
| Consultar lista administrativa de utilizadores | Não | Sim |

### Ownership dos Items

Cada Item criado fica associado automaticamente ao utilizador autenticado através do respetivo identificador.

O campo `ownerId` é definido pelo servidor, não sendo aceite como fonte de autoridade quando enviado pelo cliente.

Nas operações de consulta individual, edição e eliminação, o backend verifica simultaneamente o identificador do Item e o identificador do proprietário.

Quando um utilizador tenta aceder a um Item pertencente a outro utilizador, a API devolve `404 Not Found`, evitando revelar a existência de recursos privados.

### Proteção administrativa

As operações de escrita sobre vinis estão protegidas e exigem autenticação e função `ADMIN`.

Foi também protegida a consulta administrativa dos utilizadores através do endpoint:

`GET /api/admin/users`

Este endpoint devolve apenas os campos necessários, sem expor hashes de passwords.

## 6. Proteção da API

Foram implementadas várias medidas de segurança no backend.

### Validação e allowlists

Os dados recebidos são validados no servidor.

Nas operações de criação e atualização são utilizados campos explicitamente permitidos, evitando que o cliente consiga modificar propriedades internas ou privilegiadas através do corpo do pedido.

### Endpoints públicos e privados

Os endpoints foram separados de acordo com a necessidade de autenticação.

As listagens públicas de Items e vinis utilizam projeção explícita dos campos devolvidos e paginação com limite máximo de 100 resultados.

As operações privadas exigem um token válido.

### CORS e limites

A configuração CORS permite apenas a origem frontend autorizada:

`http://localhost:5173`

Foi também configurado um limite de tamanho para os pedidos JSON e rate limiting nos endpoints de registo e login, limitando tentativas excessivas.

### Gestão de segredos

As variáveis sensíveis são mantidas em ficheiros `.env`, excluídos do Git.

As principais variáveis utilizadas são:
- `DATABASE_URL`
- `JWT_SECRET`

O backend verifica a presença e o comprimento mínimo do segredo JWT durante o arranque.

O projeto inclui ficheiros `.env.example` com valores fictícios para orientar a configuração.

### Tratamento de erros e logs

As respostas públicas da API utilizam mensagens controladas, evitando expor detalhes internos, consultas SQL ou stack traces.

Os hashes das passwords não são devolvidos nas respostas JSON.

## 7. Vulnerabilidades analisadas e corrigidas

Foram selecionadas duas vulnerabilidades para análise e demonstração da respetiva mitigação.

### 7.1. Broken Access Control / IDOR

**Causa:** Um utilizador poderia tentar consultar, editar ou eliminar um Item pertencente a outro utilizador, alterando o identificador presente no URL do pedido.

**Componente afetado:** Endpoints de consulta individual, edição e eliminação de Items.

**Correção:** Foi implementado controlo de propriedade no backend. As consultas e operações são filtradas pelo identificador do Item e pelo identificador do utilizador autenticado.

**Teste realizado:** Foi criado um Item pertencente ao utilizador 1 e tentou-se aceder ao mesmo através do utilizador 2.

Resultados observados:
- Utilizador proprietário: `200 OK`.
- Outro utilizador a consultar o Item: `404 Not Found`.
- Outro utilizador a editar o Item: `404 Not Found`.
- Outro utilizador a eliminar o Item: `404 Not Found`.

A tentativa de acesso indevido foi bloqueada.

### 7.2. Mass Assignment

**Causa:** A aceitação direta de campos enviados pelo cliente poderia permitir modificar propriedades que deveriam ser controladas exclusivamente pelo servidor, como `ownerId` ou `role`.

**Componente afetado:** Endpoints de criação e atualização de recursos.

**Correção:** Foram implementadas allowlists de campos permitidos. O proprietário de um Item é sempre definido através do utilizador autenticado, ignorando o valor fornecido pelo cliente.

A função do utilizador também é atribuída pelo servidor durante o registo.

**Teste realizado:** Foi enviado um pedido de criação de Item com um `ownerId` diferente do utilizador autenticado.

Resultado observado:
- Pedido aceite: `201 Created`.
- O Item ficou associado ao proprietário autenticado (`ownerId: 1`), ignorando o valor `ownerId: 2` enviado no corpo do pedido.

Foi também tentado criar um utilizador enviando a função `ADMIN` no pedido de registo. O servidor atribuiu corretamente a função `USER`.

## 8. Integração com o frontend

A interface React foi adaptada para integrar o mecanismo de autenticação e autorização.

Foram criadas as seguintes funcionalidades:

- Página de registo.
- Página de início de sessão.
- Gestão do estado de autenticação através de `AuthContext`.
- Armazenamento da sessão no `sessionStorage`.
- Inclusão automática do token JWT no cabeçalho `Authorization: Bearer`.
- Opção visível para terminar sessão.
- Apresentação do email e da função do utilizador autenticado.
- Adaptação dos elementos da interface de acordo com as permissões.

### Comportamento por função

Os utilizadores `USER` podem gerir os seus próprios Items, mas não podem criar, editar ou eliminar vinis.

Os utilizadores `ADMIN` podem executar as operações administrativas sobre os vinis e consultar a lista administrativa de utilizadores.

A interface apresenta mensagens adequadas para respostas de erro, incluindo estados `401 Unauthorized` e `403 Forbidden`.

## 9. Instalação e configuração

### Pré-requisitos

- Node.js instalado.
- PostgreSQL instalado e em execução.
- Base de dados PostgreSQL criada com o nome `vinis_db`.

### Instalação do backend

Na pasta `backend`, executar:

```bash
npm install
```

Criar o ficheiro `.env`, utilizando como referência o `.env.example`.

Configurar as variáveis:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/vinis_db?schema=public"
JWT_SECRET="SUBSTITUIR_POR_UM_SEGREDO_ALEATORIO_COM_PELO_MENOS_64_CARACTERES"
```

Os valores apresentados são exemplos e devem ser substituídos pelos valores locais.

### Migrações e Prisma

Para aplicar as migrações:

```bash
npx prisma migrate dev
```

Para gerar o Prisma Client:

```bash
npx prisma generate
```

### Instalação do frontend

Na pasta `frontend`, executar:

```bash
npm install
```

Criar o ficheiro `.env`, utilizando como referência o `.env.example`.

Configurar:

```env
VITE_API_URL=/api
```

O Vite utiliza um proxy para encaminhar os pedidos para o backend, disponível em `http://localhost:3000`.

## 10. Execução da aplicação

Para executar a aplicação, é necessário iniciar os serviços pela seguinte ordem:

1. PostgreSQL.
2. Backend.
3. Frontend.

### Backend

Na pasta `backend`:

```bash
node server.js
```

A API fica disponível em:

`http://localhost:3000`

### Frontend

Noutro terminal, na pasta `frontend`:

```bash
npm run dev
```

A interface fica disponível em:

`http://localhost:5173`

## 11. Testes realizados

Os testes foram realizados localmente, utilizando pedidos HTTP e a interface React.

### Testes de backend

| Cenário | Resultado observado |
|---|---|
| Registo válido | 201 Created |
| Registo com email duplicado | 409 Conflict |
| Registo com email inválido | 400 Bad Request |
| Registo com password demasiado curta | 400 Bad Request |
| Tentativa de atribuir ADMIN no registo | Função USER atribuída |
| Login com credenciais válidas | 200 OK |
| Login com password incorreta | 401 Unauthorized |
| Pedido protegido sem token | 401 Unauthorized |
| Token adulterado | 401 Unauthorized |
| Utilizador USER a aceder a operação administrativa | 403 Forbidden |
| Utilizador ADMIN a consultar lista administrativa | 200 OK |
| Utilizador a consultar Item de outro proprietário | 404 Not Found |
| Utilizador a editar Item de outro proprietário | 404 Not Found |
| Utilizador a eliminar Item de outro proprietário | 404 Not Found |
| Tentativa de Mass Assignment de ownerId | Proprietário definido pelo servidor |
| Utilizador USER a criar vinil | 403 Forbidden |
| Pedido de listagem com limite superior ao permitido | 400 Bad Request |

### Testes de frontend

| Cenário | Resultado |
|---|---|
| Compilação de produção (`npm run build`) | Aprovado |
| Abertura da página inicial | Aprovado |
| Navegação entre as páginas principais | Aprovado |
| Apresentação das opções de login e registo sem sessão | Aprovado |
| Registo e início de sessão | Aprovado |
| Apresentação do email e função na barra de navegação | Aprovado |
| Ocultação das operações administrativas para USER na página de vinis | Aprovado |
| Logout e remoção da sessão | Não testado |
| Edição e eliminação de Items pela interface | Não confirmado nesta fase |
| Interface em resolução móvel no TP5 | Não testado |

Os testes de backend demonstram a aplicação das regras de autenticação, autorização e propriedade dos recursos. Os testes de frontend foram limitados aos cenários indicados.

## 12. Evidências

A pasta `Evidências` contém capturas de ecrã dos testes e funcionalidades desenvolvidas ao longo dos trabalhos práticos.

Para o TP5, as evidências relevantes incluem:
- Registo de utilizador.
- Início de sessão.
- Sessão autenticada na interface.
- Apresentação das funções dos utilizadores.
- Ocultação das operações administrativas para utilizadores comuns.
- Respostas de acesso recusado.
- Testes de ownership e Mass Assignment.
- Testes de autenticação e autorização realizados através de pedidos HTTP.

Não devem ser incluídos tokens JWT, passwords ou outros segredos nas evidências.

## 13. Utilização de ferramentas de Inteligência Artificial

Foi utilizada uma ferramenta de Inteligência Artificial como apoio ao desenvolvimento do projeto, nomeadamente na compreensão de erros, implementação e revisão de código, esclarecimento de conceitos de segurança aplicacional, integração frontend/backend e preparação da documentação.

As sugestões foram acompanhadas e revistas durante o desenvolvimento. Foram realizadas verificações manuais, testes através de pedidos HTTP e verificações de compilação para validar o funcionamento da aplicação.

## 14. Histórico do projeto

O trabalho foi desenvolvido sobre o repositório Git utilizado nas etapas anteriores, preservando a continuidade e o histórico de versões do projeto.

**Repositório:** https://github.com/joaofrajuca/lei022-tp1-joao-frajuca

**Commit a avaliar:** a preencher após o commit final do TP5.