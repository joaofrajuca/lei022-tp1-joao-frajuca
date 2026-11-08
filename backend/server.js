const express = require('express');
const { createHandler } = require('graphql-http/lib/use/express');
const { schema, createRoot } = require('./schema');

const app = express();
const PORT = 3000;

app.use((req, res, next) => {
    if (req.path === '/graphql') {
        return next();
    }

    express.json()(req, res, next);
});

let items = [
    { id: 1, name: 'Item1' },
    { id: 2, name: 'Item2' }
];

let vinis = [
    {
        id: 1,
        name: 'Abbey Road',
        artist: 'The Beatles',
        status: 'disponivel',
        createdAt: '2026-10-05T10:00:00.000Z'
    },
    {
        id: 2,
        name: 'The Dark Side of the Moon',
        artist: 'Pink Floyd',
        status: 'emprestado',
        createdAt: '2026-10-05T10:05:00.000Z'
    }
];

// GET all items
app.get('/api/items', (req, res) => {
    let result = items;

    if (req.query.name) {
        const name = req.query.name.trim().toLowerCase();

        result = items.filter(item =>
            item.name.toLowerCase().includes(name)
        );
    }

    res.status(200).json(result);
});

// POST item
app.post('/api/items', (req, res) => {
    const name = req.body.name;

    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O campo name é obrigatório'
        });
    }

    const newId = items.length === 0
        ? 1
        : Math.max(...items.map(item => item.id)) + 1;

    const newItem = {
        id: newId,
        name: name.trim()
    };

    items.push(newItem);

    res.status(201)
        .location(`/api/items/${newItem.id}`)
        .json(newItem);
});

// GET item by id
app.get('/api/items/:id', (req, res) => {
    const id = req.params.id;

    if (!/^[1-9][0-9]*$/.test(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const itemId = Number(id);
    const item = items.find(item => item.id === itemId);

    if (!item) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe item com id ${id}`
        });
    }

    res.status(200).json(item);
});

// PUT item
app.put('/api/items/:id', (req, res) => {
    const id = req.params.id;

    if (!/^[1-9][0-9]*$/.test(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const itemId = Number(id);
    const name = req.body.name;

    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O campo name é obrigatório'
        });
    }

    const item = items.find(item => item.id === itemId);

    if (!item) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe item com id ${id}`
        });
    }

    item.name = name.trim();

    res.status(200).json(item);
});

// DELETE item
app.delete('/api/items/:id', (req, res) => {
    const id = req.params.id;

    if (!/^[1-9][0-9]*$/.test(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const itemId = Number(id);
    const index = items.findIndex(item => item.id === itemId);

    if (index === -1) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe item com id ${id}`
        });
    }

    items.splice(index, 1);

    res.status(204).send();
});

// GET all vinis
app.get('/api/vinis', (req, res) => {
    res.status(200).json(vinis);
});

// GET vinil by id
app.get('/api/vinis/:id', (req, res) => {
    const id = req.params.id;

    if (!/^[1-9][0-9]*$/.test(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const vinilId = Number(id);
    const vinil = vinis.find(vinil => vinil.id === vinilId);

    if (!vinil) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe vinil com id ${id}`
        });
    }

    res.status(200).json(vinil);
});

// POST vinil
app.post('/api/vinis', (req, res) => {
    const { name, artist, status } = req.body;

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

    const validStatuses = [
        'disponivel',
        'emprestado',
        'avariado'
    ];

    const normalizedStatus = status.trim().toLowerCase();

    if (!validStatuses.includes(normalizedStatus)) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O status deve ser disponivel, emprestado ou avariado'
        });
    }

    const normalizedName = name.trim().toLowerCase();

    const duplicate = vinis.find(
        vinil => vinil.name.toLowerCase() === normalizedName
    );

    if (duplicate) {
        return res.status(409).json({
            status: 409,
            title: 'Conflito',
            detail: 'Já existe um vinil com esse nome'
        });
    }

    const newId = vinis.length === 0
        ? 1
        : Math.max(...vinis.map(vinil => vinil.id)) + 1;

    const newVinil = {
        id: newId,
        name: name.trim(),
        artist: artist.trim(),
        status: normalizedStatus,
        createdAt: new Date().toISOString()
    };

    vinis.push(newVinil);

    res.status(201)
        .location(`/api/vinis/${newVinil.id}`)
        .json(newVinil);
});

// PUT vinil
app.put('/api/vinis/:id', (req, res) => {
    const id = req.params.id;

    if (!/^[1-9][0-9]*$/.test(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const vinilId = Number(id);
    const vinil = vinis.find(vinil => vinil.id === vinilId);

    if (!vinil) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe vinil com id ${id}`
        });
    }

    const { name, artist, status } = req.body;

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

    const validStatuses = [
        'disponivel',
        'emprestado',
        'avariado'
    ];

    const normalizedStatus = status.trim().toLowerCase();

    if (!validStatuses.includes(normalizedStatus)) {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O status deve ser disponivel, emprestado ou avariado'
        });
    }

    const normalizedName = name.trim().toLowerCase();

    const duplicate = vinis.find(
        otherVinil =>
            otherVinil.id !== vinilId &&
            otherVinil.name.toLowerCase() === normalizedName
    );

    if (duplicate) {
        return res.status(409).json({
            status: 409,
            title: 'Conflito',
            detail: 'Já existe um vinil com esse nome'
        });
    }

    vinil.name = name.trim();
    vinil.artist = artist.trim();
    vinil.status = normalizedStatus;

    // createdAt não é alterado no PUT

    res.status(200).json(vinil);
});

// DELETE vinil
app.delete('/api/vinis/:id', (req, res) => {
    const id = req.params.id;

    if (!/^[1-9][0-9]*$/.test(id)) {
        return res.status(400).json({
            status: 400,
            title: 'ID inválido',
            detail: 'O id deve ser um número inteiro positivo'
        });
    }

    const vinilId = Number(id);
    const index = vinis.findIndex(vinil => vinil.id === vinilId);

    if (index === -1) {
        return res.status(404).json({
            status: 404,
            title: 'Não encontrado',
            detail: `Não existe vinil com id ${id}`
        });
    }

    vinis.splice(index, 1);

    res.status(204).send();
});

app.all('/graphql', createHandler({
schema,
rootValue: createRoot(vinis)
}));

// Erro de JSON inválido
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

    next(err);
});

// Rota não encontrada
app.use((req, res) => {
    res.status(404).json({
        status: 404,
        title: 'Não encontrado',
        detail: 'Rota não encontrada'
    });
});

app.listen(PORT, () => {
    console.log(`API a executar em http://localhost:${PORT}`);
});