import Fornecedor from '../model/Fornecedor.js';
import {
  selecionarFornecedores,
  selecionarFornecedorPorId,
  inserirFornecedor,
  atualizarFornecedorPorId,
  excluirFornecedorPorId,
} from '../repository/fornecedorRepository.js';
import { contarProdutosDoFornecedor } from '../repository/produtoRepository.js';

function erroServidor(res, error) {
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ mensagem: 'Já existe um fornecedor com esse CNPJ.' });
  }
  console.log(error);
  return res.status(500).json({ mensagem: 'Erro ao acessar o banco de dados.' });
}

export async function cadastrarFornecedor(req, res) {
  const { nome, cnpj } = req.body || {};
  const fornecedor = new Fornecedor({ nome, cnpj });
  const erros = fornecedor.validar();

  if (erros.length > 0) {
    return res.status(400).json({ mensagem: 'Dados inválidos.', erros });
  }

  try {
    fornecedor.id_fornecedor = await inserirFornecedor(fornecedor);
    return res.status(201).json({ mensagem: 'Fornecedor cadastrado com sucesso.', dados: fornecedor });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function listarFornecedores(req, res) {
  try {
    const fornecedores = await selecionarFornecedores();
    return res.status(200).json({ mensagem: 'Lista de fornecedores.', dados: fornecedores });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function buscarFornecedor(req, res) {
  const { id } = req.params;

  if (!Fornecedor.validarId(id)) {
    return res.status(400).json({ mensagem: 'ID inválido.' });
  }

  try {
    const fornecedor = await selecionarFornecedorPorId(id);

    if (!fornecedor) {
      return res.status(404).json({ mensagem: 'Fornecedor não encontrado.' });
    }

    return res.status(200).json({ mensagem: 'Fornecedor encontrado.', dados: fornecedor });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function atualizarFornecedor(req, res) {
  const { id } = req.params;

  if (!Fornecedor.validarId(id)) {
    return res.status(400).json({ mensagem: 'ID inválido.' });
  }

  const { nome, cnpj } = req.body || {};

  if (nome === undefined && cnpj === undefined) {
    return res.status(400).json({ mensagem: 'Envie o nome ou o cnpj para atualizar.' });
  }

  try {
    const atual = await selecionarFornecedorPorId(id);

    if (!atual) {
      return res.status(404).json({ mensagem: 'Fornecedor não encontrado.' });
    }

    const fornecedor = new Fornecedor({
      id_fornecedor: atual.id_fornecedor,
      nome: nome ?? atual.nome,
      cnpj: cnpj ?? atual.cnpj,
    });
    const erros = fornecedor.validar();

    if (erros.length > 0) {
      return res.status(400).json({ mensagem: 'Dados inválidos.', erros });
    }

    await atualizarFornecedorPorId(id, fornecedor);
    return res.status(200).json({ mensagem: 'Fornecedor atualizado com sucesso.', dados: fornecedor });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function excluirFornecedor(req, res) {
  const { id } = req.params;

  if (!Fornecedor.validarId(id)) {
    return res.status(400).json({ mensagem: 'ID inválido.' });
  }

  try {
    const fornecedor = await selecionarFornecedorPorId(id);

    if (!fornecedor) {
      return res.status(404).json({ mensagem: 'Fornecedor não encontrado.' });
    }

    const produtosDesvinculados = await contarProdutosDoFornecedor(id);
    await excluirFornecedorPorId(id);

    return res.status(200).json({
      mensagem: 'Fornecedor excluído com sucesso. Os produtos dele ficaram sem fornecedor.',
      produtosDesvinculados,
    });
  } catch (error) {
    return erroServidor(res, error);
  }
}
