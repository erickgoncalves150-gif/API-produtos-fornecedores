import conexao from '../database/conexao.js';

const SELECT_PRODUTO_COM_FORNECEDOR = `
  SELECT
    p.id_produto,
    p.descricao,
    p.preco,
    p.peso,
    p.fk_id_fornecedor,
    f.id_fornecedor,
    f.nome AS nome_fornecedor,
    f.cnpj AS cnpj_fornecedor
  FROM produto p
  LEFT JOIN fornecedor f ON f.id_fornecedor = p.fk_id_fornecedor
`;

export async function selecionarProdutos() {
  const [linhas] = await conexao.execute(
    `${SELECT_PRODUTO_COM_FORNECEDOR} ORDER BY p.id_produto`
  );
  return linhas;
}

export async function selecionarProdutoPorId(id) {
  const [linhas] = await conexao.execute(
    `${SELECT_PRODUTO_COM_FORNECEDOR} WHERE p.id_produto = ?`,
    [id]
  );
  return linhas[0] ?? null;
}

export async function inserirProduto(produto) {
  const [resultado] = await conexao.execute(
    'INSERT INTO produto (descricao, preco, peso) VALUES (?, ?, ?)',
    [produto.descricao, produto.preco, produto.peso]
  );
  return resultado.insertId;
}

export async function atualizarProdutoPorId(id, produto) {
  const [resultado] = await conexao.execute(
    'UPDATE produto SET descricao = ?, preco = ?, peso = ? WHERE id_produto = ?',
    [produto.descricao, produto.preco, produto.peso, id]
  );
  return resultado.affectedRows;
}

export async function excluirProdutoPorId(id) {
  const [resultado] = await conexao.execute(
    'DELETE FROM produto WHERE id_produto = ?',
    [id]
  );
  return resultado.affectedRows;
}

export async function definirFornecedorDoProduto(idProduto, idFornecedor) {
  const [resultado] = await conexao.execute(
    'UPDATE produto SET fk_id_fornecedor = ? WHERE id_produto = ?',
    [idFornecedor, idProduto]
  );
  return resultado.affectedRows;
}

export async function removerFornecedorDoProduto(idProduto) {
  const [resultado] = await conexao.execute(
    'UPDATE produto SET fk_id_fornecedor = NULL WHERE id_produto = ?',
    [idProduto]
  );
  return resultado.affectedRows;
}

export async function contarProdutosDoFornecedor(idFornecedor) {
  const [linhas] = await conexao.execute(
    'SELECT COUNT(*) AS total FROM produto WHERE fk_id_fornecedor = ?',
    [idFornecedor]
  );
  return Number(linhas[0].total);
}
