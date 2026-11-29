CREATE DATABASE IF NOT EXISTS api_produtos_fornecedores;
USE api_produtos_fornecedores;

DROP TABLE IF EXISTS produto;
DROP TABLE IF EXISTS fornecedor;

CREATE TABLE fornecedor (
  id_fornecedor INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  cnpj CHAR(14) NOT NULL UNIQUE
);

CREATE TABLE produto (
  id_produto INT AUTO_INCREMENT PRIMARY KEY,
  descricao VARCHAR(150) NOT NULL,
  preco DECIMAL(10, 2) NOT NULL,
  peso DECIMAL(10, 3) NOT NULL,
  fk_id_fornecedor INT NULL,
  FOREIGN KEY (fk_id_fornecedor) REFERENCES fornecedor (id_fornecedor)
    ON DELETE SET NULL
    ON UPDATE CASCADE
);
