const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Sua chave da API OpenAI (coloque aqui ou use variável de ambiente)
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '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';

app.use(cors());
app.use(express.json());

// Rota de teste para verificar se o servidor está funcionando
app.get('/', (req, res) => {
    res.json({ 
        status: 'online', 
        message: 'Servidor do NPC com IA está funcionando!',
        endpoints: {
            chat: 'POST /chat',
            health: 'GET /health'
        }
    });
});

// Rota de verificação de saúde
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rota principal para chat com IA
app.post('/chat', async (req, res) => {
    try {
        const { messages, model } = req.body;
        
        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'Mensagens inválidas' });
        }

        console.log('Recebida requisição de chat:', JSON.stringify(req.body, null, 2));

        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: model || 'gpt-3.5-turbo',
                messages: messages,
                max_tokens: 150,
                temperature: 0.7
            },
            {
                headers: {
                    'Authorization': `Bearer ${OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            }
        );

        console.log('Resposta da OpenAI recebida com sucesso');
        res.json(response.data);

    } catch (error) {
        console.error('Erro ao conectar com OpenAI:', error.response?.data || error.message);
        
        if (error.response?.status === 401) {
            res.status(401).json({ error: 'Chave de API inválida' });
        } else if (error.response?.status === 429) {
            res.status(429).json({ error: 'Muitas requisições. Aguarde um momento.' });
        } else {
            res.status(500).json({ 
                error: 'Erro ao conectar com a IA',
                details: error.message
            });
        }
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log('Pronto para receber requisições do Roblox!');
});
