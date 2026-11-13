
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

function formatVinil(vinil) {
    return {
        id: vinil.id,
        name: vinil.name,
        artist: vinil.artist.name,
        status: vinil.status,
        createdAt: vinil.createdAt.toISOString()
    };
}

function createRoot(prisma) {
    return {
        vinis: async () => {
            const vinis = await prisma.vinil.findMany({
                include: {
                    artist: true
                },
                orderBy: {
                    id: 'asc'
                }
            });

            return vinis.map(formatVinil);
        },

        vinil: async ({ id }) => {
            if (!Number.isInteger(id) || id <= 0) {
                throw new Error('O ID deve ser um número inteiro positivo.');
            }

            const vinil = await prisma.vinil.findUnique({
                where: { id },
                include: {
                    artist: true
                }
            });

            if (!vinil) {
                throw new Error(`Não existe vinil com id ${id}.`);
            }

            return formatVinil(vinil);
        },

        createVinil: async ({ name, artist, status }) => {
            if (
                typeof name !== 'string' ||
                !name.trim() ||
                typeof artist !== 'string' ||
                !artist.trim()
            ) {
                throw new Error('O nome e o artista são obrigatórios.');
            }

            const normalizedStatus = status.trim().toLowerCase();

            if (!['disponivel', 'emprestado', 'avariado'].includes(normalizedStatus)) {
                throw new Error('Estado inválido.');
            }

            const normalizedName = name.trim();

            const duplicate = await prisma.vinil.findFirst({
                where: {
                    name: {
                        equals: normalizedName,
                        mode: 'insensitive'
                    }
                }
            });

            if (duplicate) {
                throw new Error('Já existe um vinil com esse nome.');
            }

            const newVinil = await prisma.$transaction(async (tx) => {
                let existingArtist = await tx.artist.findFirst({
                    where: {
                        name: {
                            equals: artist.trim(),
                            mode: 'insensitive'
                        }
                    }
                });

                if (!existingArtist) {
                    existingArtist = await tx.artist.create({
                        data: {
                            name: artist.trim()
                        }
                    });
                }

                return tx.vinil.create({
                    data: {
                        name: normalizedName,
                        status: normalizedStatus,
                        artistId: existingArtist.id
                    },
                    include: {
                        artist: true
                    }
                });
            });

            return formatVinil(newVinil);
        }
    };
}

module.exports = { schema, createRoot };
