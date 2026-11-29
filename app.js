import 'dotenv/config';
import express from 'express';
import fornecedorRoutes from './routes/fornecedorRoutes.js';
import produtoRoutes from './routes/produtoRoutes.js';

const app = express();
const PORTA = process.env.PORT || 3000;

app.use(express.json());

app.use(fornecedorRoutes);
app.use(produtoRoutes);

app.use((req, res) => {
  res.status(404).json({ mensagem: 'Rota não encontrada.' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensagem: 'JSON inválido.' });
  }
  res.status(500).json({ mensagem: 'Erro no servidor.' });
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando na porta ${PORTA}`);
});
