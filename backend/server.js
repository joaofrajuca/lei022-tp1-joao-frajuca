const express = require('express');

const app = express();

app.use(express.json());

const PORT = 3000;

let items = [
    { id: 1, name: 'Item1' },
    { id: 2, name: 'Item2' }
];

app.get('/', (req, res) => {
    res.json({
        message: 'API a funcionar'
    });
});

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

app.post('/api/items', (req, res) => {
    const name = req.body.name;

    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
            status: 400,
            title: 'Dados inválidos',
            detail: 'O campo name é obrigatório'
        });
    }

    const newItem = {
        id: items.length + 1,
        name: name.trim()
    };

    items.push(newItem);

    res.status(201)
        .location(`/api/items/${newItem.id}`)
        .json(newItem);
});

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
            detail: `Não existe item com id ${req.params.id}`
        });
    }

    res.status(200).json(item);
});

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

app.listen(PORT, () => {
    console.log(`API a executar em http://localhost:${PORT}`);
});