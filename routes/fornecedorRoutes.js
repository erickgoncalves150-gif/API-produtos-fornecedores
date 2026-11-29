import { Router } from 'express';
import {
  cadastrarFornecedor,
  listarFornecedores,
  buscarFornecedor,
  atualizarFornecedor,
  excluirFornecedor,
} from '../controller/fornecedorController.js';

const router = Router();

router.post('/fornecedor', cadastrarFornecedor);
router.get('/fornecedor', listarFornecedores);
router.get('/fornecedor/:id', buscarFornecedor);
router.patch('/fornecedor/:id', atualizarFornecedor);
router.delete('/fornecedor/:id', excluirFornecedor);

export default router;
