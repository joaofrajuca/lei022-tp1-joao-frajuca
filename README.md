# TP4 — Interface Web e Integração com a API REST

**Unidade Curricular:** LEI022 — Laboratório de Desenvolvimento de Software
**Aluno:** João Frajuca
**Número:** 240001499

## 1. Introdução

Este trabalho corresponde à quarta etapa do desenvolvimento da aplicação iniciada no TP1 e continuada nos TP2 e TP3.

O objetivo principal consiste no desenvolvimento de uma interface web em React, integrada com a API REST existente, permitindo gerir os itens e os vinis através de uma aplicação gráfica.

A interface comunica exclusivamente com a API REST, mantendo a lógica de negócio e a persistência de dados no backend já desenvolvido.

## 2. Tecnologias utilizadas

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- GraphQL

### Frontend
- React
- Vite
- JavaScript
- React Router DOM
- HTML e CSS

### Testes e ferramentas
- Postman
- pgAdmin
- ESLint
- Git e GitHub

## 3. Estrutura e persistência

A aplicação utiliza uma base de dados PostgreSQL denominada `vinis_db`.

A ligação à base de dados é configurada através da variável de ambiente `DATABASE_URL`, definida no ficheiro `.env` do backend.

O Prisma ORM é utilizado para executar operações de leitura, criação, atualização e eliminação de registos.

O modelo da base de dados inclui as seguintes entidades:

- **Item:** representa os itens da API.
- **Artist:** representa os artistas.
- **Vinil:** representa os vinis existentes na coleção.

### Relação entre artistas e vinis

Foi implementada uma relação de um para muitos (1:N):

- Um artista pode estar associado a vários vinis.
- Cada vinil está associado a um único artista.

A relação é implementada através da chave estrangeira `artistId` na tabela `Vinil`.

Foi também definida a restrição `onDelete: Restrict`, impedindo a eliminação de um artista enquanto existirem vinis associados.

## 4. Instalação e configuração

### Pré-requisitos

- Node.js instalado.
- PostgreSQL instalado e em execução.
- Base de dados PostgreSQL criada com o nome `vinis_db`.

### Instalação do backend

Na pasta `backend`, executar:

```bash
npm install
```

### Configuração da ligação à base de dados

Criar um ficheiro `.env` na pasta `backend`, utilizando como referência o ficheiro `.env.example`.

Configurar a variável:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/vinis_db?schema=public"
```

Substituir `YOUR_PASSWORD` pela palavra-passe definida no PostgreSQL.

### Migrações

Para aplicar as migrações à base de dados:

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

### Configuração do frontend

Na pasta `frontend`, criar um ficheiro `.env`, utilizando como referência o `.env.example`.

A variável de ambiente utilizada é:

```env
VITE_API_URL=/api
```

O Vite utiliza um proxy para encaminhar os pedidos `/api` para o backend, disponível em `http://localhost:3000`.

## 5. Estrutura do projeto

O projeto está organizado em duas partes principais:

- **backend:** contém a API REST, a lógica de negócio e a ligação à base de dados.
- **frontend:** contém a interface web desenvolvida em React.

A estrutura principal do frontend é a seguinte:

```text
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── ConfirmDialog.jsx
│   │   ├── Navbar.jsx
│   │   └── VinilForm.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Items.jsx
│   │   ├── ItemDetail.jsx
│   │   ├── Vinis.jsx
│   │   └── VinilDetail.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── package.json
└── vite.config.js
```

### Organização dos componentes

- **components:** contém componentes reutilizáveis, como a barra de navegação, o formulário de vinis e a janela de confirmação de eliminação.
- **pages:** contém as páginas da aplicação, incluindo a página inicial, listagens e páginas de detalhes.
- **services:** contém o módulo responsável pela comunicação HTTP com a API REST.

## 6. Execução da aplicação

Para executar a aplicação, é necessário iniciar os serviços pela seguinte ordem:

1. PostgreSQL.
2. Backend.
3. Frontend.

### Executar o backend

Na pasta `backend`, executar:

```bash
node server.js
```

A API fica disponível em:

`http://localhost:3000`

### Executar o frontend

Noutro terminal, na pasta `frontend`, executar:

```bash
npm run dev
```

A interface web fica disponível em:

`http://localhost:5173`

## 7. Funcionalidades da interface web

A interface permite gerir os recursos disponibilizados pela API REST.

### Gestão de vinis

Foram implementadas as seguintes funcionalidades:

- Listagem de vinis.
- Consulta dos detalhes de um vinil.
- Criação de novos vinis.
- Edição de vinis existentes.
- Eliminação de vinis com confirmação explícita.

O formulário permite preencher o nome do vinil, o artista e o estado, que pode ser disponível, emprestado ou avariado.

### Gestão de Items

Foram implementadas as seguintes funcionalidades:

- Listagem de Items.
- Consulta dos detalhes de um Item.
- Criação de novos Items.
- Edição de Items existentes.
- Eliminação de Items com confirmação explícita.
- Pesquisa de Items por nome.

A pesquisa utiliza o parâmetro `name` disponibilizado pela API REST.

### Navegação

Foi implementada uma barra de navegação que permite aceder à página inicial, à gestão de vinis e à gestão de Items.

A navegação entre páginas é realizada através do React Router DOM.

## 8. Integração com a API e tratamento de erros

A comunicação entre o frontend e o backend é realizada através de pedidos HTTP utilizando `fetch`.

O módulo `services/api.js` centraliza os pedidos à API REST, evitando a duplicação de código nas páginas.

Foram implementados mecanismos para tratar diferentes estados e situações:

- Estado de carregamento dos dados.
- Apresentação de mensagens quando não existem registos.
- Apresentação de mensagens de sucesso ou erro.
- Tratamento de erros HTTP, incluindo 400, 404, 409 e 500.
- Tratamento de falhas de ligação e indisponibilidade do servidor.
- Apresentação de mensagens de validação nos formulários.

Os formulários incluem validação dos campos obrigatórios e impedem o envio enquanto uma operação de escrita está em curso.

## 9. Testes realizados

Foram realizados testes manuais na interface web e através do Postman.

| Teste | Resultado |
|---|---|
| Listagem de vinis | Aprovado |
| Consulta dos detalhes de um vinil | Aprovado |
| Criação de vinis | Aprovado |
| Edição de vinis | Aprovado |
| Eliminação de vinis com confirmação | Aprovado |
| Listagem de Items | Aprovado |
| Consulta dos detalhes de um Item | Aprovado |
| Criação de Items | Aprovado |
| Edição de Items | Aprovado |
| Eliminação de Items com confirmação | Aprovado |
| Pesquisa de Items por nome | Aprovado |
| Validação de campos obrigatórios no frontend | Aprovado |
| Validação de dados inválidos no backend | Aprovado |
| Tratamento de registos inexistentes (404) | Aprovado |
| Tratamento de falhas de ligação à API | Aprovado |
| Visualização em ecrã de telemóvel | Aprovado |
| Compilação de produção (`npm run build`) | Aprovado |
| Análise estática (`npm run lint`) | Aprovado |

Foi também verificado que as alterações efetuadas através da interface são persistidas na base de dados.

### Testes de responsividade

A interface foi testada através das ferramentas de desenvolvimento do Google Chrome, utilizando a simulação de um dispositivo iPhone SE.

Foram verificadas as páginas Início, Vinis e Items, incluindo a apresentação dos formulários, listas e elementos de navegação.

## 10. Evidências

A pasta `Evidências` contém capturas de ecrã dos testes e funcionalidades desenvolvidas ao longo dos trabalhos práticos.

As evidências do TP4 devem incluir, nomeadamente:

- Página inicial.
- Listagem de vinis.
- Detalhes e edição de um vinil.
- Criação e eliminação de vinis.
- Listagem e pesquisa de Items.
- Detalhes e edição de um Item.
- Criação e eliminação de Items.
- Mensagens de validação e tratamento de erros.
- Interface em modo mobile.

A coleção Postman incluída no projeto permite reproduzir os pedidos utilizados nos testes da API.

## 11. Utilização de ferramentas de Inteligência Artificial

Foi utilizada uma ferramenta de Inteligência Artificial como apoio ao desenvolvimento, nomeadamente na compreensão de erros, organização e revisão de código, esclarecimento de conceitos relacionados com React e integração com APIs REST, e melhoria da documentação.

A ferramenta foi também utilizada como apoio à identificação de problemas durante os testes e à preparação de mensagens de erro e validações.

O código foi acompanhado, revisto e testado durante o desenvolvimento, tendo sido realizadas verificações manuais de funcionamento, testes através do Postman e verificações com ESLint e Vite.

## 12. Histórico do projeto

O trabalho foi desenvolvido sobre o repositório Git utilizado nas etapas anteriores, mantendo o histórico de versões do projeto.

**Repositório:** https://github.com/joaofrajuca/lei022-tp1-joao-frajuca
