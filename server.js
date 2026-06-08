const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Configurações
app.use(cors()); // Permite conexões do front-end
app.use(express.json()); // Permite que o servidor entenda dados em JSON
app.use(express.static('public')); // Serve os arquivos da sua pasta 'public' (seu index.html)

// Banco de Dados "Falso" (em memória)
// Banco de Dados "Falso" (em memória) com imagens!
let itens = [
    {
        id: 101, usuario_id: 2, tipo: 'perdido', titulo: 'Carteira de Couro Preta',
        descricao: 'Contém documentos. Não havia dinheiro.', local: 'Praça Central', data: '2026-06-01', resolvido: false,
        imagem: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&q=80' // Foto de uma carteira
    },
    {
        id: 102, usuario_id: 3, tipo: 'achado', titulo: 'Chaves com Chaveiro',
        descricao: 'Encontrado no banco.', local: 'Biblioteca', data: '2026-06-05', resolvido: false,
        imagem: 'https://images.unsplash.com/photo-1559114674-d4560ea3d014?w=500&q=80' // Foto de chaves
    },
    {
        id: 103, usuario_id: 4, tipo: 'perdido', titulo: 'Garrafa Térmica Verde',
        descricao: 'Esqueci na sala 304.', local: 'Sala 304', data: '2026-06-07', resolvido: false,
        imagem: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80' // Foto de garrafa
    },
    {
        id: 104, usuario_id: 5, tipo: 'achado', titulo: 'Fone Bluetooth Branco',
        descricao: 'Estava na mesa.', local: 'Refeitório', data: '2026-06-08', resolvido: false,
        imagem: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=500&q=80' // Foto de fones
    }
];

// Rota 1: Buscar todos os itens (GET)
app.get('/api/itens', (req, res) => {
    res.json(itens);
});

// Rota 2: Cadastrar um novo item (POST)
app.post('/api/itens', (req, res) => {
    const novoItem = req.body;
    novoItem.id = Date.now(); // Gera um ID único simples
    novoItem.resolvido = false;
    
    itens.push(novoItem);
    
    res.status(201).json({ mensagem: 'Item cadastrado com sucesso!', item: novoItem });
});

// Rota 3: Atualizar um item existente (PUT)
app.put('/api/itens/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = itens.findIndex(i => i.id === id);

    if (index !== -1) {
        itens[index] = { ...itens[index], ...req.body };
        res.json({ mensagem: 'Item atualizado com sucesso!', item: itens[index] });
    } else {
        res.status(404).json({ erro: 'Item não encontrado' });
    }
});

// Rota 4: Excluir um item (DELETE)
app.delete('/api/itens/:id', (req, res) => {
    const id = parseInt(req.params.id);
    itens = itens.filter(i => i.id !== id);
    res.json({ mensagem: 'Item excluído com sucesso!' });
});

// --- SISTEMA DE CHAT (MENSAGENS) ---
let mensagens = []; // Memória para salvar as mensagens

// Rota 5: Enviar uma mensagem (Contato)
app.post('/api/mensagens', (req, res) => {
    const novaMensagem = req.body;
    novaMensagem.id = Date.now();
    novaMensagem.data = new Date().toISOString();
    
    mensagens.push(novaMensagem);
    res.status(201).json({ mensagem: 'Mensagem enviada com sucesso!' });
});

// Iniciando o servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});