require('dotenv').config(); // Abre o nosso "cofre" .env
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); // Ferramenta do Banco de Dados

const app = express();

// Configurações padrão
app.use(cors());
app.use(express.json()); // Permite que o servidor entenda dados em formato JSON (como formulários)

// --- NOSSAS ROTAS (GUICHÊS DE ATENDIMENTO) ---

// 1. Rotas de Autenticação (Cadastro e Login)
const authRoutes = require('./routes/authRoutes'); 
app.use('/api/auth', authRoutes); 

// 2. Rotas de Agendamento (Marcar Consulta)
const agendamentoRoutes = require('./routes/agendamentoRoutes');
app.use('/api/agendamentos', agendamentoRoutes);


// Conexão com o Banco de Dados (MongoDB)
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Banco de Dados (MongoDB) conectado com sucesso!');
  })
  .catch((erro) => {
    console.log('❌ Erro ao conectar no MongoDB:', erro);
  });

// Nossa Rota de Teste (Apenas para ver se o servidor tá vivo)
app.get('/', (req, res) => {
  res.send('O servidor e o Banco de Dados da Clínica estão rodando! 🚀');
});

// Iniciando o Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});