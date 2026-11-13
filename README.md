# TP3 — Persistência e Relações na API

**Unidade Curricular:** LEI022 — Laboratório de Desenvolvimento de Software
**Aluno:** João Frajuca
**Número:** 240001499

## 1. Introdução

Este trabalho corresponde à terceira etapa do desenvolvimento da API REST iniciada no TP1 e continuada no TP2.

O objetivo principal consiste em substituir o armazenamento temporário em memória por uma base de dados PostgreSQL, utilizando o Prisma ORM para gerir a persistência dos dados e as relações entre entidades.

Foram mantidas as funcionalidades REST existentes e a integração GraphQL desenvolvida na etapa anterior.

## 2. Tecnologias utilizadas

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- GraphQL
- Postman

## 3. Estrutura e persistência

A aplicação utiliza uma base de dados PostgreSQL denominada `vinis_db`.

A ligação à base de dados é configurada através da variável de ambiente `DATABASE_URL`, definida no ficheiro `.env`.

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

### Instalação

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

## 5. Execução da aplicação

Na pasta `backend`, executar:

```bash
node server.js
```

A API fica disponível em:

`http://localhost:3000`

## 6. Testes realizados

Os testes foram realizados através do Postman e do pgAdmin.

Foram verificados os seguintes aspetos:

- Operações CRUD dos itens.
- Operações CRUD dos vinis.
- Consulta de vinis por identificador.
- Criação e associação de artistas aos respetivos vinis.
- Relação 1:N entre artistas e vinis.
- Persistência dos dados após reiniciar o servidor.
- Validação de dados inválidos.
- Deteção de registos duplicados.
- Respostas adequadas para recursos inexistentes.
- Integridade referencial da base de dados.

Foi confirmado que os dados permanecem disponíveis após o reinício do servidor.

Foi também verificado que não é possível eliminar um artista que ainda tenha vinis associados, devido à restrição de integridade referencial.

## 7. GraphQL

A integração GraphQL desenvolvida no TP2 foi mantida e adaptada para utilizar a persistência através do Prisma.

O endpoint GraphQL é:

`http://localhost:3000/graphql`

Foram mantidas operações de consulta de todos os vinis, consulta individual e criação de vinis.

## 8. Evidências e testes

A pasta `Evidências` contém capturas de ecrã relativas aos testes realizados:

- `relacao-artist.PNG`
- `integridade referencial.PNG`

A coleção Postman incluída no projeto permite reproduzir os pedidos utilizados nos testes.

## 9. Utilização de ferramentas de Inteligência Artificial

Foi utilizada uma ferramenta de Inteligência Artificial como apoio ao desenvolvimento, nomeadamente na compreensão de erros, revisão e reorganização de código, esclarecimento de conceitos relacionados com Prisma e PostgreSQL e melhoria da documentação.

As alterações foram acompanhadas e verificadas durante o desenvolvimento, tendo os testes sido executados através do Postman e do pgAdmin.

## 10. Histórico do projeto

O trabalho foi desenvolvido sobre o repositório Git utilizado nas etapas anteriores, mantendo o histórico de versões do projeto.

**Repositório:** https://github.com/joaofrajuca/lei022-tp1-joao-frajuca