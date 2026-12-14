const { authenticateToken, requireRole } = require('./auth');
require('dotenv').config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 64) {
    console.error('Erro: JWT_SECRET não está definida ou é demasiado curta.');
    process.exit(1);
}
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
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

app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use((req, res, next) => {
    if (req.path === '/graphql') {
        return next();
    }

    express.json({ limit: '10kb' })(req, res, next);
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

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        status: 429,
        title: 'Demasiadas tentativas',
        detail: 'Tente novamente mais tarde'
    }
});

// POST registar utilizador
app.post('/api/auth/register', authLimiter, asyncRoute(async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        typeof password !== 'string'
    ) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'Email e password são obrigatórios'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (
        normalizedEmail.length > 254 ||
        !emailRegex.test(normalizedEmail)
    ) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O formato do email é inválido'
        });
    }

    if (password.length < 12 || password.length > 128) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'A password deve ter entre 12 e 128 caracteres'
        });
    }

    const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail }
    });

    if (existingUser) {
        return res.status(409).json({
            status: 409,
            title: 'Conflito',
            detail: 'Não foi possível criar a conta com esses dados'
        });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
        data: {
            email: normalizedEmail,
            passwordHash
        },
        select: {
            id: true,
            email: true,
            role: true,
            createdAt: true
        }
    });

    res.status(201).json(newUser);
}));

// POST iniciar sessão
app.post('/api/auth/login', authLimiter, asyncRoute(async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        typeof password !== 'string'
    ) {
        return res.status(401).json({
            status: 401,
            title: 'Não autenticado',
            detail: 'Credenciais inválidas'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
            id: true,
            email: true,
            passwordHash: true,
            role: true
        }
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({
            status: 401,
            title: 'Não autenticado',
            detail: 'Credenciais inválidas'
        });
    }

    const token = jwt.sign(
        { role: user.role },
        process.env.JWT_SECRET,
        {
            subject: String(user.id),
            expiresIn: '1h',
            algorithm: 'HS256'
        }
    );

    res.status(200).json({
        token,
        user: {
            id: user.id,
            email: user.email,
            role: user.role
        }
    });
}));

// GET all users (admin only)
app.get(
    '/api/admin/users',
    authenticateToken,
    requireRole('ADMIN'),
    asyncRoute(async (req, res) => {
        const users = await prisma.user.findMany({
            orderBy: { id: 'asc' },
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true
            }
        });

        res.status(200).json(users);
    })
);

// GET all items (public)
app.get('/api/items', asyncRoute(async (req, res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        return res.status(400).json({
            status: 400,
            title: 'Parâmetros inválidos',
            detail: 'A página deve ser positiva e o limite deve estar entre 1 e 100'
        });
    }

    const where = {};

    if (req.query.name) {
        if (typeof req.query.name !== 'string') {
            return res.status(400).json({
                status: 400,
                title: 'Parâmetros inválidos',
                detail: 'O nome de pesquisa é inválido'
            });
        }

        where.name = {
            contains: req.query.name.trim(),
            mode: 'insensitive'
        };
    }

    const items = await prisma.item.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
            id: true,
            name: true
        }
    });

    res.status(200).json({
        page,
        limit,
        items
    });
}));

// POST item
app.post('/api/items', authenticateToken, asyncRoute(async (req, res) => {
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
            name: name.trim(),
            ownerId: req.user.id
        },
        select: {
            id: true,
            name: true,
            ownerId: true
        }
    });

    res.status(201)
        .location(`/api/items/${newItem.id}`)
        .json(newItem);
}));
// GET item by id
app.get('/api/items/:id', authenticateToken, asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const item = await prisma.item.findFirst({
        where: {
            id: Number(id),
            ownerId: req.user.id
        },
        select: {
            id: true,
            name: true,
            ownerId: true
        }
    });

    if (!item) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: 'O item não existe ou não tem permissão para o consultar'
        });
    }

    res.status(200).json(item);
}));

// PUT item
app.put('/api/items/:id', authenticateToken, asyncRoute(async (req, res) => {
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

    const item = await prisma.item.findFirst({
        where: {
            id: Number(id),
            ownerId: req.user.id
        }
    });

    if (!item) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: 'O item não existe ou não tem permissão para o editar'
        });
    }

    const updatedItem = await prisma.item.update({
        where: { id: item.id },
        data: {
            name: name.trim()
        },
        select: {
            id: true,
            name: true,
            ownerId: true
        }
    });

    res.status(200).json(updatedItem);
}));

// DELETE item
app.delete('/api/items/:id', authenticateToken, asyncRoute(async (req, res) => {
    const id = req.params.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const item = await prisma.item.findFirst({
        where: {
            id: Number(id),
            ownerId: req.user.id
        }
    });

    if (!item) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: 'O item não existe ou não tem permissão para o eliminar'
        });
    }

    await prisma.item.delete({
        where: { id: item.id }
    });

    res.status(204).send();
}));

// GET all vinis (public)
app.get('/api/vinis', asyncRoute(async (req, res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        return res.status(400).json({
            status: 400,
            title: 'Parâmetros inválidos',
            detail: 'A página deve ser positiva e o limite deve estar entre 1 e 100'
        });
    }

    const vinis = await prisma.vinil.findMany({
        orderBy: {
            id: 'asc'
        },
        skip: (page - 1) * limit,
        take: limit,
        select: {
            id: true,
            name: true,
            status: true,
            createdAt: true,
            artist: {
                select: {
                    name: true
                }
            }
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
app.post('/api/vinis', authenticateToken, requireRole('ADMIN'), asyncRoute(async (req, res) => {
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
app.put('/api/vinis/:id', authenticateToken, requireRole('ADMIN'), asyncRoute(async (req, res) => {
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
app.delete('/api/vinis/:id', authenticateToken, requireRole('ADMIN'), asyncRoute(async (req, res) => {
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

// GraphQL (admin only)
app.all(
    '/graphql',
    authenticateToken,
    requireRole('ADMIN'),
    createHandler({
        schema,
        rootValue: createRoot(prisma)
    })
);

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
