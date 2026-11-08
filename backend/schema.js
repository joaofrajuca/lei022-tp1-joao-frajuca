const { buildSchema } = require('graphql');

const schema = buildSchema(`
    type Vinil {
    id: Int!
    name: String!
    artist: String!
    status: String!
    createdAt: String!
}

type Query {
    vinis: [Vinil!]!
    vinil(id: Int!): Vinil
}

type Mutation {
    createVinil(name: String!, artist: String!, status: String!): Vinil
}
`);

function createRoot(vinis) {
    return {
    vinis: () => vinis,

        vinil: ({ id }) => {
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error('O ID deve ser um número inteiro positivo.');
        }

        const vinil = vinis.find(vinil => vinil.id === id);

        if (!vinil) {
            throw new Error(`Não existe vinil com id ${id}.`);
        }

        return vinil;
    },

    createVinil: ({ name, artist, status }) => {
    if (!name.trim() || !artist.trim()) {
        throw new Error('O nome e o artista são obrigatórios.');
    }

    const normalizedStatus = status.trim().toLowerCase();

    if (!['disponivel', 'emprestado', 'avariado'].includes(normalizedStatus)) {
        throw new Error('Estado inválido.');
    }

    if (vinis.some(vinil => vinil.name.toLowerCase() === name.trim().toLowerCase())) {
        throw new Error('Já existe um vinil com esse nome.');
    }

    const newVinil = {
        id: vinis.length ? Math.max(...vinis.map(vinil => vinil.id)) + 1 : 1,
        name: name.trim(),
        artist: artist.trim(),
        status: normalizedStatus,
        createdAt: new Date().toISOString()
    };

    vinis.push(newVinil);

    return newVinil;
    }
};
}

module.exports = { schema, createRoot };