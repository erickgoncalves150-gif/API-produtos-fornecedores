import conexao from '../database/conexao.js';

export async function selecionarFornecedores() {
  const [linhas] = await conexao.execute(
    'SELECT id_fornecedor, nome, cnpj FROM fornecedor ORDER BY id_fornecedor'
  );
  return linhas;
}

export async function selecionarFornecedorPorId(id) {
  const [linhas] = await conexao.execute(
    'SELECT id_fornecedor, nome, cnpj FROM fornecedor WHERE id_fornecedor = ?',
    [id]
  );
  return linhas[0] ?? null;
}

export async function inserirFornecedor(fornecedor) {
  const [resultado] = await conexao.execute(
    'INSERT INTO fornecedor (nome, cnpj) VALUES (?, ?)',
    [fornecedor.nome, fornecedor.cnpj]
  );
  return resultado.insertId;
}

export async function atualizarFornecedorPorId(id, fornecedor) {
  const [resultado] = await conexao.execute(
    'UPDATE fornecedor SET nome = ?, cnpj = ? WHERE id_fornecedor = ?',
    [fornecedor.nome, fornecedor.cnpj, id]
  );
  return resultado.affectedRows;
}

export async function excluirFornecedorPorId(id) {
  const [resultado] = await conexao.execute(
    'DELETE FROM fornecedor WHERE id_fornecedor = ?',
    [id]
  );
  return resultado.affectedRows;
}
