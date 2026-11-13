
require('dotenv').config();

const express = require('express');
const { createHandler } = require('graphql-http/lib/use/express');
const { schema, createRoot } = require('./schema');

const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});

const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 3000;

app.use((req, res, next) => {
    if (req.path === '/graphql') {
        return next();
    }

    express.json()(req, res, next);
});
// Função auxiliar para operações assíncronas
const asyncRoute = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
};

// Validação de IDs
function isValidId(id) {
    return /^[1-9][0-9]*$/.test(id);
}

// Validação de estados dos vinis
const validStatuses = [
    'disponivel',
    'emprestado',
    'avariado'
];

function normalizeStatus(status) {
    if (typeof status !== 'string') {
        return null;
    }

    const normalized = status.trim().toLowerCase();

    return validStatuses.includes(normalized)
        ? normalized
        : null;
}

// Converter um vinil da base de dados para o formato da API
function formatVinil(vinil) {
    return {
        id: vinil.id,
        name: vinil.name,
        artist: vinil.artist.name,
        status: vinil.status,
        createdAt: vinil.createdAt.toISOString()
    };
}

// Criar ou encontrar artista e criar vinil numa transação
async function createVinil(data) {
    return prisma.$transaction(async (tx) => {
        let artist = await tx.artist.findFirst({
            where: {
                name: {
                    equals: data.artist,
                    mode: 'insensitive'
                }
            }
        });

        if (!artist) {
            artist = await tx.artist.create({
                data: {
                    name: data.artist
                }
            });
        }

        return tx.vinil.create({
            data: {
                name: data.name,
                status: data.status,
                artistId: artist.id
            },
            include: {
                artist: true
            }
        });
    });
}

// Encontrar ou criar artista e atualizar vinil numa transação
async function updateVinil(id, data) {
    return prisma.$transaction(async (tx) => {
        let artist = await tx.artist.findFirst({
            where: {
                name: {
                    equals: data.artist,
                    mode: 'insensitive'
                }
            }
        });

        if (!artist) {
            artist = await tx.artist.create({
                data: {
                    name: data.artist
                }
            });
        }

        return tx.vinil.update({
            where: { id },
            data: {
                name: data.name,
                status: data.status,
                artistId: artist.id
            },
            include: {
                artist: true
            }
        });
    });
}

// GET all items
app.get('/api/items', asyncRoute(async (req, res) => {
    const where = {};

    if (req.query.name) {
        where.name = {
            contains: req.query.name.trim(),
            mode: 'insensitive'
        };
    }

    const items = await prisma.item.findMany({
        where,
        orderBy: { id: 'asc' }
    });

    res.status(200).json(items);
}));

// POST item
app.post('/api/items', asyncRoute(async (req, res) => {
    const { name } = req.body || {};

    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O campo name é obrigatório'
        });
    }

    const newItem = await prisma.item.create({
        data: {
            name: name.trim()
        }
    });

    res.status(201)
        .location(`/api/items/${newItem.id}`)
        .json(newItem);
}));

// GET item by id
app.get('/api/items/:id', asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const item = await prisma.item.findUnique({
        where: { id: Number(id) }
    });

    if (!item) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe item com id ${id}`
        });
    }

    res.status(200).json(item);
}));

// PUT item
app.put('/api/items/:id', asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const { name } = req.body || {};

    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O campo name é obrigatório'
        });
    }

    const itemId = Number(id);

    const existingItem = await prisma.item.findUnique({
        where: { id: itemId }
    });

    if (!existingItem) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe item com id ${id}`
        });
    }

    const updatedItem = await prisma.item.update({
        where: { id: itemId },
        data: {
            name: name.trim()
        }
    });

    res.status(200).json(updatedItem);
}));

// DELETE item
app.delete('/api/items/:id', asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const itemId = Number(id);

    const item = await prisma.item.findUnique({
        where: { id: itemId }
    });

    if (!item) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe item com id ${id}`
        });
    }

    await prisma.item.delete({
        where: { id: itemId }
    });

    res.status(204).send();
}));

// GET all vinis
app.get('/api/vinis', asyncRoute(async (req, res) => {
    const vinis = await prisma.vinil.findMany({
        include: {
            artist: true
        },
        orderBy: {
            id: 'asc'
        }
    });

    res.status(200).json(vinis.map(formatVinil));
}));

// GET vinil by id
app.get('/api/vinis/:id', asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const vinil = await prisma.vinil.findUnique({
        where: { id: Number(id) },
        include: {
            artist: true
        }
    });

    if (!vinil) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe vinil com id ${id}`
        });
    }

    res.status(200).json(formatVinil(vinil));
}));

// POST vinil
app.post('/api/vinis', asyncRoute(async (req, res) => {
    const { name, artist, status } = req.body || {};

    if (
        typeof name !== 'string' ||
        name.trim() === '' ||
        typeof artist !== 'string' ||
        artist.trim() === '' ||
        typeof status !== 'string'
    ) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'Os campos name, artist e status são obrigatórios'
        });
    }

    const normalizedStatus = normalizeStatus(status);

    if (!normalizedStatus) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O status deve ser disponivel, emprestado ou avariado'
        });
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
        return res.status(409).json({
            status: 409,
            title: 'Conflito',
            detail: 'Já existe um vinil com esse nome'
        });
    }

    const newVinil = await createVinil({
        name: normalizedName,
        artist: artist.trim(),
        status: normalizedStatus
    });

    res.status(201)
        .location(`/api/vinis/${newVinil.id}`)
        .json(formatVinil(newVinil));
}));

// PUT vinil
app.put('/api/vinis/:id', asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const vinilId = Number(id);

    const existingVinil = await prisma.vinil.findUnique({
        where: { id: vinilId }
    });

    if (!existingVinil) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe vinil com id ${id}`
        });
    }

    const { name, artist, status } = req.body || {};

    if (
        typeof name !== 'string' ||
        name.trim() === '' ||
        typeof artist !== 'string' ||
        artist.trim() === '' ||
        typeof status !== 'string'
    ) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'Os campos name, artist e status são obrigatórios'
        });
    }

    const normalizedStatus = normalizeStatus(status);

    if (!normalizedStatus) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O status deve ser disponivel, emprestado ou avariado'
        });
    }

    const normalizedName = name.trim();

    const duplicate = await prisma.vinil.findFirst({
        where: {
            id: { not: vinilId },
            name: {
                equals: normalizedName,
                mode: 'insensitive'
            }
        }
    });

    if (duplicate) {
        return res.status(409).json({
            status: 409,
            title: 'Conflito',
            detail: 'Já existe um vinil com esse nome'
        });
    }

    const updatedVinil = await updateVinil(vinilId, {
        name: normalizedName,
        artist: artist.trim(),
        status: normalizedStatus
    });

    res.status(200).json(formatVinil(updatedVinil));
}));

// DELETE vinil
app.delete('/api/vinis/:id', asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const vinilId = Number(id);

    const vinil = await prisma.vinil.findUnique({
        where: { id: vinilId }
    });

    if (!vinil) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe vinil com id ${id}`
        });
    }

    await prisma.vinil.delete({
        where: { id: vinilId }
    });

    res.status(204).send();
}));

// GraphQL
app.all('/graphql', createHandler({
    schema,
    rootValue: createRoot(prisma)
}));

// Erro de JSON inválido e erros da base de dados
app.use((err, req, res, next) => {
    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        'body' in err
    ) {
        return res.status(400).json({
            status: 400,
            title: 'JSON inválido',
            detail: 'O corpo da requisição contém JSON inválido'
        });
    }

    if (err.code === 'P2002') {
        return res.status(409).json({
            status: 409,
            title: 'Conflito',
            detail: 'Já existe um registo com esses dados'
        });
    }

    if (err.code === 'P2003') {
        return res.status(409).json({
            status: 409,
            title: 'Conflito',
            detail: 'A operação viola uma relação existente na base de dados'
        });
    }

    if (err.code === 'P2025') {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: 'O registo solicitado não foi encontrado'
        });
    }

    console.error(err);

    res.status(500).json({
        status: 500,
        title: 'Erro interno',
        detail: 'Ocorreu um erro interno no servidor'
    });
});

// Rota não encontrada
app.use((req, res) => {
    res.status(404).json({
        status: 404,
        title: 'Não encontrado',
        detail: 'Rota não encontrada'
    });
});

const server = app.listen(PORT, () => {
    console.log(`API a executar em http://localhost:${PORT}`);
});

// Encerrar corretamente a ligação à base de dados
async function shutdown() {
    await prisma.$disconnect();
    server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
