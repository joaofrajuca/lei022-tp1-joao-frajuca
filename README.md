# LEI022 TP1 — Primeira API REST

## Identificação

- Estudante: João Frajuca
- Unidade curricular: Laboratório de Desenvolvimento de Software
- TP1: Primeira API REST

## Tecnologias

- Node.js
- Express
- Postman

## Instalação

A partir da pasta backend/, instalar as dependências com:

npm install

## Execução

A partir da pasta backend/, iniciar a API com:

node server.js

A API fica disponível em:

http://localhost:3000

## Recursos

### Items

O recurso obrigatório items contém:

- id — número inteiro positivo gerado pelo servidor
- name — texto não vazio

Endpoints:

| Método | Endpoint | Parâmetros / corpo | Sucesso | Erros |
|---|---|---|---|---|
| GET | /api/items | — | 200 | — |
| GET | /api/items?name=... | name | 200 | — |
| GET | /api/items/:id | id inteiro positivo | 200 | 400, 404 |
| POST | /api/items | { "name": "..." } | 201 + Location | 400 |
| PUT | /api/items/:id | { "name": "..." } | 200 | 400, 404 |
| DELETE | /api/items/:id | id inteiro positivo | 204 | 400, 404 |

A pesquisa por name ignora maiúsculas/minúsculas e espaços exteriores e procura o termo no nome do item.

### Vinis

O recurso adicional escolhido foi vinis.

Cada vinil contém:

- id
- name
- artist
- status
- createdAt

O campo status pode assumir os valores:

- disponivel
- emprestado
- avariado

O campo createdAt é gerado pelo servidor em formato ISO 8601.

Endpoints:

| Método | Endpoint | Parâmetros / corpo | Sucesso | Erros |
|---|---|---|---|---|
| GET | /api/vinis | — | 200 | — |
| GET | /api/vinis/:id | id inteiro positivo | 200 | 400, 404 |
| POST | /api/vinis | name, artist, status | 201 + Location | 400, 409 |
| PUT | /api/vinis/:id | name, artist, status | 200 | 400, 404, 409 |
| DELETE | /api/vinis/:id | id inteiro positivo | 204 | 400, 404 |

Não são permitidos dois vinis com o mesmo nome, ignorando maiúsculas/minúsculas.

## Testes

Os testes foram realizados no Postman através de uma Collection com os endpoints dos recursos items e vinis.

### Resultados da última execução

| Pedido | Esperado | Obtido |
|---|---:|---:|
| GET /api/items | 200 | 200 |
| GET /api/items/1 | 200 | 200 |
| POST /api/items | 201 | 201 |
| PUT /api/items/1 | 200 | 200 |
| DELETE /api/items/1 | 204 | 204 |
| GET /api/vinis | 200 | 200 |
| GET /api/vinis/1 | 200 | 200 |
| POST /api/vinis | 201 | 201 |
| PUT /api/vinis/1 | 200 | 200 |
| DELETE /api/vinis/1 | 204 | 204 |

Todos os 10 pedidos principais passaram na última execução da Collection.

## Utilização de IA

Foi utilizada IA como apoio ao desenvolvimento do projeto.

A IA foi utilizada principalmente como um guia de apoio na implementação e revisão da API REST, incluindo o CRUD do recurso adicional vinis, validações, respostas HTTP e preparação dos testes no Postman.


