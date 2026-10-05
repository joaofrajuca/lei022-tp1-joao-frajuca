const express = require('express');

const app = express();

app.use(express.json());

const PORT = 3000;

app.get('/', (req, res) => {
    res.json({
        message: 'API a funcionar'
    });
});

app.listen(PORT, () => {
    console.log(`API a executar em http://localhost:${PORT}`);
});