import { Router } from 'express';
import {
  cadastrarProduto,
  listarProdutos,
  buscarProduto,
  atualizarProduto,
  excluirProduto,
  vincularFornecedor,
  removerFornecedor,
} from '../controller/produtoController.js';

const router = Router();

router.post('/produto', cadastrarProduto);
router.get('/produto', listarProdutos);
router.get('/produto/:id', buscarProduto);
router.patch('/produto/:id', atualizarProduto);
router.delete('/produto/:id', excluirProduto);

router.patch('/produto/:idProduto/fornecedor/:idFornecedor', vincularFornecedor);
router.patch('/produto/:idProduto/remover-fornecedor', removerFornecedor);

export default router;
