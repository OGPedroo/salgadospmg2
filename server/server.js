const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const db = require('./db');
const usuariosRoutes = require('./routes/usuarios');

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '..')));

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/cadastro', usuariosRoutes);

app.get('/api/health', async (req, res) => {
  res.json({
    status: 'online',
    mensagem: 'API online',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/*', (req, res) => {
  res.status(404).json({
    sucesso: false,
    mensagem: `Rota ${req.originalUrl} não encontrada na api`
  });
});

app.use((err, req, res, next) => {
  console.error('Erro', err);
  res.status(500).json({
    sucesso: false,
    mensagem: 'Ocorreu um erro interno no servidor.'
  });
});

async function startServer() {
  try {
    await db.initDatabase();
    app.listen(PORT, () => console.log("Servidor online"));
  } catch (error) {
    console.error('Erro fatal ao iniciar o servidor:', error);
    process.exit(1);
  }
}

startServer();
