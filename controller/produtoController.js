import Produto from '../model/Produto.js';
import Fornecedor from '../model/Fornecedor.js';
import {
  selecionarProdutos,
  selecionarProdutoPorId,
  inserirProduto,
  atualizarProdutoPorId,
  excluirProdutoPorId,
  definirFornecedorDoProduto,
  removerFornecedorDoProduto,
} from '../repository/produtoRepository.js';
import { selecionarFornecedorPorId } from '../repository/fornecedorRepository.js';

function erroServidor(res, error) {
  console.log(error);
  return res.status(500).json({ mensagem: 'Erro ao acessar o banco de dados.' });
}

function montarProduto(linha) {
  let fornecedor = null;

  if (linha.id_fornecedor) {
    fornecedor = {
      id_fornecedor: linha.id_fornecedor,
      nome: linha.nome_fornecedor,
      cnpj: linha.cnpj_fornecedor,
    };
  }

  return {
    id_produto: linha.id_produto,
    descricao: linha.descricao,
    preco: Number(linha.preco),
    peso: Number(linha.peso),
    fk_id_fornecedor: linha.fk_id_fornecedor,
    fornecedor,
  };
}

export async function cadastrarProduto(req, res) {
  const { descricao, preco, peso, fk_id_fornecedor } = req.body || {};

  if (fk_id_fornecedor !== undefined) {
    return res.status(400).json({ mensagem: 'Não envie o fornecedor no cadastro. Use a rota de vínculo.' });
  }

  const produto = new Produto({ descricao, preco, peso });
  const erros = produto.validar();

  if (erros.length > 0) {
    return res.status(400).json({ mensagem: 'Dados inválidos.', erros });
  }

  try {
    const id = await inserirProduto(produto);
    const novo = await selecionarProdutoPorId(id);
    return res.status(201).json({ mensagem: 'Produto cadastrado com sucesso.', dados: montarProduto(novo) });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function listarProdutos(req, res) {
  try {
    const produtos = await selecionarProdutos();
    return res.status(200).json({ mensagem: 'Lista de produtos.', dados: produtos.map(montarProduto) });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function buscarProduto(req, res) {
  const { id } = req.params;

  if (!Produto.validarId(id)) {
    return res.status(400).json({ mensagem: 'ID inválido.' });
  }

  try {
    const produto = await selecionarProdutoPorId(id);

    if (!produto) {
      return res.status(404).json({ mensagem: 'Produto não encontrado.' });
    }

    return res.status(200).json({ mensagem: 'Produto encontrado.', dados: montarProduto(produto) });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function atualizarProduto(req, res) {
  const { id } = req.params;

  if (!Produto.validarId(id)) {
    return res.status(400).json({ mensagem: 'ID inválido.' });
  }

  const { descricao, preco, peso, fk_id_fornecedor } = req.body || {};

  if (fk_id_fornecedor !== undefined) {
    return res.status(400).json({ mensagem: 'Não envie o fornecedor aqui. Use a rota de vínculo.' });
  }

  if (descricao === undefined && preco === undefined && peso === undefined) {
    return res.status(400).json({ mensagem: 'Envie descricao, preco ou peso para atualizar.' });
  }

  try {
    const atual = await selecionarProdutoPorId(id);

    if (!atual) {
      return res.status(404).json({ mensagem: 'Produto não encontrado.' });
    }

    const produto = new Produto({
      id_produto: atual.id_produto,
      descricao: descricao ?? atual.descricao,
      preco: preco ?? Number(atual.preco),
      peso: peso ?? Number(atual.peso),
    });
    const erros = produto.validar();

    if (erros.length > 0) {
      return res.status(400).json({ mensagem: 'Dados inválidos.', erros });
    }

    await atualizarProdutoPorId(id, produto);
    const atualizado = await selecionarProdutoPorId(id);
    return res.status(200).json({ mensagem: 'Produto atualizado com sucesso.', dados: montarProduto(atualizado) });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function excluirProduto(req, res) {
  const { id } = req.params;

  if (!Produto.validarId(id)) {
    return res.status(400).json({ mensagem: 'ID inválido.' });
  }

  try {
    const produto = await selecionarProdutoPorId(id);

    if (!produto) {
      return res.status(404).json({ mensagem: 'Produto não encontrado.' });
    }

    await excluirProdutoPorId(id);
    return res.status(200).json({ mensagem: 'Produto excluído com sucesso.' });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function vincularFornecedor(req, res) {
  const { idProduto, idFornecedor } = req.params;
  const erros = [];

  if (!Produto.validarId(idProduto)) erros.push('ID do produto inválido.');
  if (!Fornecedor.validarId(idFornecedor)) erros.push('ID do fornecedor inválido.');

  if (erros.length > 0) {
    return res.status(400).json({ mensagem: 'IDs inválidos.', erros });
  }

  try {
    const produto = await selecionarProdutoPorId(idProduto);
    if (!produto) {
      return res.status(404).json({ mensagem: 'Produto não encontrado.' });
    }

    const fornecedor = await selecionarFornecedorPorId(idFornecedor);
    if (!fornecedor) {
      return res.status(404).json({ mensagem: 'Fornecedor não encontrado.' });
    }

    await definirFornecedorDoProduto(idProduto, idFornecedor);
    const atualizado = await selecionarProdutoPorId(idProduto);
    return res.status(200).json({ mensagem: 'Fornecedor vinculado ao produto.', dados: montarProduto(atualizado) });
  } catch (error) {
    return erroServidor(res, error);
  }
}

export async function removerFornecedor(req, res) {
  const { idProduto } = req.params;

  if (!Produto.validarId(idProduto)) {
    return res.status(400).json({ mensagem: 'ID inválido.' });
  }

  try {
    const produto = await selecionarProdutoPorId(idProduto);

    if (!produto) {
      return res.status(404).json({ mensagem: 'Produto não encontrado.' });
    }

    await removerFornecedorDoProduto(idProduto);
    const atualizado = await selecionarProdutoPorId(idProduto);
    return res.status(200).json({ mensagem: 'Vínculo removido. Produto e fornecedor foram mantidos.', dados: montarProduto(atualizado) });
  } catch (error) {
    return erroServidor(res, error);
  }
}
