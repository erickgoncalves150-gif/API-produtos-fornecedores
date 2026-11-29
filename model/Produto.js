export default class Produto {
  constructor({ id_produto = null, descricao, preco, peso, fk_id_fornecedor = null } = {}) {
    this.id_produto = id_produto;
    this.descricao = descricao;
    this.preco = preco;
    this.peso = peso;
    this.fk_id_fornecedor = fk_id_fornecedor;
  }

  static validarId(id) {
    const numero = Number(id);
    return Number.isInteger(numero) && numero > 0;
  }

  validar() {
    const erros = [];

    if (typeof this.descricao !== 'string' || this.descricao.trim().length < 3) {
      erros.push('A descrição deve ter pelo menos 3 caracteres.');
    }

    if (typeof this.preco !== 'number' || this.preco <= 0) {
      erros.push('O preço deve ser maior que zero.');
    }

    if (typeof this.peso !== 'number' || this.peso <= 0) {
      erros.push('O peso deve ser maior que zero.');
    }

    return erros;
  }
}
