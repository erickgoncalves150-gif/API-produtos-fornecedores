# API de Produtos e Fornecedores

API REST para cadastrar, consultar, atualizar e excluir **produtos** e **fornecedores** de uma indústria, com vínculo entre eles por chave estrangeira.

- Um fornecedor pode estar vinculado a **vários produtos**.
- Cada produto tem **no máximo um** fornecedor principal (ou nenhum).
- O vínculo só é alterado pelas rotas de relacionamento.

Atividade 11 – Rotas com relacionamento e validações (SENAI – Programação de Aplicativos).

## Tecnologias

- Node.js (módulos ES)
- Express
- MySQL com a biblioteca `mysql2/promise`
- dotenv (variáveis de ambiente)
- Postman (testes)
- Git e GitHub (versionamento)

## Estrutura

```
api-produtos-fornecedores/
├── controller/
│   ├── fornecedorController.js   # recebe a requisição, valida, chama o repository e responde
│   └── produtoController.js
├── database/
│   ├── script.sql                # criação do banco e das tabelas (banco.sql é a mesma coisa)
│   ├── banco.sql
│   └── conexao.js                # pool de conexão com o MySQL (lê o .env)
├── docs/
│   ├── api-produtos-fornecedores.postman_collection.json
│   └── testes/                   # prints dos testes
├── model/
│   ├── Fornecedor.js             # representa o fornecedor e valida dados e ID
│   └── Produto.js
├── repository/
│   ├── fornecedorRepository.js   # todas as consultas SQL
│   └── produtoRepository.js
├── routes/
│   ├── fornecedorRoutes.js       # método + caminho → função do controller
│   └── produtoRoutes.js
├── app.js                        # configura o Express, registra as rotas e inicia o servidor
├── .env.example
├── .gitignore
└── package.json
```

## Banco de dados

| Tabela | Campos |
|---|---|
| `fornecedor` | `id_fornecedor` (PK), `nome`, `cnpj` (único) |
| `produto` | `id_produto` (PK), `descricao`, `preco`, `peso`, `fk_id_fornecedor` (FK, aceita NULL) |

Regras da chave estrangeira `produto.fk_id_fornecedor → fornecedor.id_fornecedor`:

- `ON DELETE SET NULL`: ao excluir um fornecedor, os produtos são mantidos e o vínculo vira `NULL`.
- `ON UPDATE CASCADE`: se o ID do fornecedor mudar, a chave estrangeira acompanha.

## Como executar

**Pré-requisitos:** Node.js 18 ou superior e MySQL 8 instalados.

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/erickgoncalves150-gif/API-produtos-fornecedores.git
   cd api-produtos-fornecedores
   npm install
   ```

2. Crie o banco: abra o arquivo `database/script.sql` no MySQL Workbench e execute o script inteiro (ícone do raio).

3. Crie o arquivo `.env` a partir do exemplo e preencha `DB_PASSWORD` com a sua senha do MySQL:

   ```bash
   cp .env.example .env
   ```

   No Windows (PowerShell): `Copy-Item .env.example .env`

4. Inicie a API:

   ```bash
   npm start
   ```

   O terminal deve mostrar `Servidor rodando na porta 3000`.

## Rotas

### Fornecedor

| Método | Rota | Ação | Sucesso |
|---|---|---|---|
| POST | `/fornecedor` | Cadastrar fornecedor | 201 |
| GET | `/fornecedor` | Listar todos | 200 |
| GET | `/fornecedor/:id` | Buscar por ID | 200 |
| PATCH | `/fornecedor/:id` | Atualizar só os campos enviados | 200 |
| DELETE | `/fornecedor/:id` | Excluir (produtos vinculados são mantidos sem fornecedor) | 200 |

### Produto

| Método | Rota | Ação | Sucesso |
|---|---|---|---|
| POST | `/produto` | Cadastrar produto (sempre sem fornecedor) | 201 |
| GET | `/produto` | Listar todos | 200 |
| GET | `/produto/:id` | Buscar por ID, com os dados do fornecedor quando houver vínculo | 200 |
| PATCH | `/produto/:id` | Atualizar só descrição, preço ou peso enviados | 200 |
| DELETE | `/produto/:id` | Excluir | 200 |

### Relacionamento

| Método | Rota | Ação | Sucesso |
|---|---|---|---|
| PATCH | `/produto/:idProduto/fornecedor/:idFornecedor` | Vincular ou substituir o fornecedor principal | 200 |
| PATCH | `/produto/:idProduto/remover-fornecedor` | Definir o vínculo como NULL, sem excluir nada | 200 |

Antes de vincular, a API valida os dois IDs e confirma no banco que o produto e o fornecedor existem. `fk_id_fornecedor` **não** é aceito no cadastro nem na atualização comum de produto (retorna 400).

## Validações

| Recurso | Regra |
|---|---|
| Fornecedor | `nome` com pelo menos 3 caracteres; `cnpj` com exatamente 14 caracteres e único |
| Produto | `descricao` com pelo menos 3 caracteres; `preco` e `peso` numéricos e maiores que zero |
| IDs | número inteiro positivo (`abc`, `0`, `-1` e `1.5` são rejeitados) |

## Exemplos

**POST /fornecedor**

```json
{ "nome": "Metalúrgica Alfa Ltda", "cnpj": "12345678000190" }
```

Resposta `201`:

```json
{
  "mensagem": "Fornecedor cadastrado com sucesso.",
  "dados": { "id_fornecedor": 4, "nome": "Metalúrgica Alfa Ltda", "cnpj": "12345678000190" }
}
```

**POST /produto**

```json
{ "descricao": "Parafuso sextavado M8", "preco": 0.85, "peso": 0.012 }
```

**GET /produto/6** depois do vínculo (`200`):

```json
{
  "mensagem": "Produto encontrado.",
  "dados": {
    "id_produto": 6,
    "descricao": "Parafuso sextavado M8",
    "preco": 0.95,
    "peso": 0.012,
    "fk_id_fornecedor": 4,
    "fornecedor": { "id_fornecedor": 4, "nome": "Metalúrgica Alfa S.A.", "cnpj": "12345678000190" }
  }
}
```

**POST /produto com dados inválidos** (`400`):

```json
{
  "mensagem": "Dados inválidos.",
  "erros": [
    "A descrição deve ter pelo menos 3 caracteres.",
    "O preço deve ser maior que zero.",
    "O peso deve ser maior que zero."
  ]
}
```

## Códigos HTTP

| Código | Quando |
|---|---|
| 200 | Consulta, atualização, exclusão, vínculo ou remoção de vínculo |
| 201 | Produto ou fornecedor cadastrado |
| 400 | Dados inválidos, IDs inválidos, CNPJ repetido ou JSON mal formatado |
| 404 | Produto ou fornecedor não encontrado |
| 500 | Falha inesperada ou erro de acesso ao banco |

## Testes

1. No Postman, clique em **Import** e selecione `docs/api-produtos-fornecedores.postman_collection.json`.
2. Execute o `database/script.sql` para começar com as tabelas vazias.
3. Com a API rodando, execute as pastas na ordem (0 a 5) ou a coleção inteira pelo **Collection Runner**. Os IDs criados ficam guardados nas variáveis da coleção, e cada requisição tem testes automáticos do status e da resposta.

| Pasta | Conteúdo |
|---|---|
| 0. Massa de dados | 3 fornecedores e 5 produtos |
| 1. Fornecedor (CRUD) | cadastrar, listar, buscar, atualizar |
| 2. Produto (CRUD) | cadastrar, listar, buscar, atualizar |
| 3. Relacionamento | vincular, consultar com fornecedor, substituir, remover vínculo |
| 4. Cenários de erro | IDs inexistentes (404), dados e IDs inválidos (400) |
| 5. Exclusão | excluir fornecedor (produto mantido) e excluir produto |

As evidências (prints) estão em [`docs/testes`](docs/testes).

