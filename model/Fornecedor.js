export default class Fornecedor {
  constructor({ id_fornecedor = null, nome, cnpj } = {}) {
    this.id_fornecedor = id_fornecedor;
    this.nome = nome;
    this.cnpj = cnpj;
  }

  static validarId(id) {
    const numero = Number(id);
    return Number.isInteger(numero) && numero > 0;
  }

  validar() {
    const erros = [];

    if (typeof this.nome !== 'string' || this.nome.trim().length < 3) {
      erros.push('O nome deve ter pelo menos 3 caracteres.');
    }

    if (typeof this.cnpj !== 'string' || this.cnpj.length !== 14) {
      erros.push('O CNPJ deve ter exatamente 14 caracteres.');
    }

    return erros;
  }
}
