# LEI022 — TP2: API REST e GraphQL

**Aluno:** João Frajuca  
**Número:** 240001499  
**Unidade Curricular:** Laboratório de Desenvolvimento de Software

## 1. Descrição do Projeto

Este projeto consiste no desenvolvimento de uma API para gestão de uma coleção de vinis, inicialmente implementada através de uma API REST no TP1 e posteriormente estendida com suporte a GraphQL no TP2.

A implementação GraphQL foi integrada no backend existente, mantendo a API REST e os respetivos endpoints.

## 2. Tecnologias Utilizadas

- Node.js
- Express
- GraphQL
- graphql-http
- Postman

## 3. Instalação e Execução

### Instalação

Aceder à pasta `backend` e instalar as dependências:

```bash
cd backend
npm install
```

### Execução

Na mesma pasta, executar:

```bash
node server.js
```

O servidor fica disponível em:

```text
http://localhost:3000
```

## 4. API REST

A API REST desenvolvida no TP1 foi mantida e continua disponível no backend.

### 4.1. Recursos Items

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/items` | Consulta todos os items |
| GET | `/api/items?name=Item1` | Pesquisa items pelo nome |
| GET | `/api/items/:id` | Consulta um item pelo ID |
| POST | `/api/items` | Cria um novo item |
| PUT | `/api/items/:id` | Atualiza um item existente |
| DELETE | `/api/items/:id` | Remove um item |

### 4.2. Recursos Vinis

Cada vinil possui os seguintes atributos:

- `id`
- `name`
- `artist`
- `status`
- `createdAt`

Os estados permitidos são:

- `disponivel`
- `emprestado`
- `avariado`

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/vinis` | Consulta todos os vinis |
| GET | `/api/vinis/:id` | Consulta um vinil pelo ID |
| POST | `/api/vinis` | Cria um novo vinil |
| PUT | `/api/vinis/:id` | Atualiza um vinil existente |
| DELETE | `/api/vinis/:id` | Remove um vinil |

A API valida os dados recebidos, os identificadores e os estados dos vinis. Também impede a criação de vinis com nomes duplicados, independentemente de diferenças entre maiúsculas e minúsculas.

## 5. API GraphQL

No TP2 foi adicionada uma interface GraphQL para gerir os vinis.

**Endpoint:**

```text
POST http://localhost:3000/graphql
```

### 5.1. Tipos e operações

O schema GraphQL define o tipo `Vinil`, com os seguintes campos:

- `id`
- `name`
- `artist`
- `status`
- `createdAt`

Foram implementadas as seguintes operações:

**Queries**

- `vinis`: devolve a lista de vinis.
- `vinil(id)`: devolve um vinil através do seu ID.

**Mutation**

- `createVinil`: permite criar um novo vinil.

### 5.2. Exemplos de utilização

**Consultar todos os vinis**

```graphql
{
  vinis {
    id
    name
    artist
    status
  }
}
```

**Consultar um vinil pelo ID**

```graphql
{
  vinil(id: 1) {
    id
    name
    artist
    status
    createdAt
  }
}
```

**Criar um vinil**

```graphql
mutation {
  createVinil(
    name: "Californication"
    artist: "Red Hot Chili Peppers"
    status: "disponivel"
  ) {
    id
    name
    artist
    status
  }
}
```

### 5.3. Validações e tratamento de erros

A implementação inclui as seguintes validações:

- O nome e o artista são obrigatórios.
- O estado tem de corresponder a um dos valores permitidos: `disponivel`, `emprestado` ou `avariado`.
- O estado é normalizado para minúsculas.
- Não é permitida a criação de vinis com nomes duplicados.
- O ID utilizado na consulta individual tem de ser um número inteiro positivo.
- É devolvido um erro quando o vinil procurado não existe.

Os erros são devolvidos através do mecanismo de erros do GraphQL.

## 6. Comparação entre REST e GraphQL

As duas abordagens foram mantidas no mesmo projeto, permitindo comparar o seu funcionamento.

### REST

Na abordagem REST, cada operação é realizada através de endpoints específicos e dos métodos HTTP correspondentes, como GET, POST, PUT e DELETE.

**Vantagem:** apresenta uma estrutura simples e familiar, com endpoints bem definidos para cada recurso.

**Desvantagem:** pode exigir vários pedidos para obter informação distribuída por diferentes recursos, podendo também devolver campos que não são necessários.

### GraphQL

Na abordagem GraphQL, as operações são realizadas através de um endpoint, sendo o cliente responsável por indicar os campos que pretende receber.

**Vantagem:** permite selecionar apenas os campos necessários e obter diferentes informações num único pedido.

**Desvantagem:** exige a definição de um schema e de resolvers, tornando a implementação inicial mais complexa.

### Adequação ao projeto

Para este projeto, GraphQL revelou-se adequado para consultar e criar vinis, permitindo selecionar os campos pretendidos e centralizar as operações num único endpoint.

A API REST foi mantida por já estar implementada no TP1 e por continuar a oferecer uma forma simples de aceder aos recursos.

## 7. Testes Realizados

Os testes foram realizados através do Postman.

| Teste | Resultado esperado |
|---|---|
| Consultar vinis através de GraphQL | Lista de vinis devolvida |
| Consultar um vinil pelo ID através de GraphQL | Vinil correspondente devolvido |
| Consultar um ID inexistente através de GraphQL | Erro de recurso inexistente |
| Criar um vinil através de GraphQL | Vinil criado com sucesso |
| Criar um vinil duplicado | Erro de duplicação |
| Criar um vinil com estado inválido | Erro de validação |
| Consultar vinis através de REST | Lista de vinis devol