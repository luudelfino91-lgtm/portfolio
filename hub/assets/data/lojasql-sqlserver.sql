/* ==========================================================
   BASE DE DADOS: LojaSQL  -  50 Lições de SQL
   Uma loja online fictícia: clientes, produtos, pedidos...

   SQL ONLINE: cole tudo no editor (motor MS SQL) e execute.
   SQL SERVER NO PC (SSMS): antes, rode  CREATE DATABASE LojaSQL;
   selecione o banco LojaSQL e só então execute este script.

   Pode rodar quantas vezes quiser: ele apaga e recria tudo.
   ========================================================== */

-- 1) Apaga as tabelas, se já existirem
IF OBJECT_ID('itens_pedido', 'U') IS NOT NULL DROP TABLE itens_pedido;
IF OBJECT_ID('pedidos', 'U') IS NOT NULL DROP TABLE pedidos;
IF OBJECT_ID('vendedores', 'U') IS NOT NULL DROP TABLE vendedores;
IF OBJECT_ID('clientes', 'U') IS NOT NULL DROP TABLE clientes;
IF OBJECT_ID('produtos', 'U') IS NOT NULL DROP TABLE produtos;
IF OBJECT_ID('categorias', 'U') IS NOT NULL DROP TABLE categorias;
IF OBJECT_ID('faixas_preco', 'U') IS NOT NULL DROP TABLE faixas_preco;

-- 2) Cria as tabelas
CREATE TABLE categorias (
    id_categoria   INT          PRIMARY KEY,
    nome_categoria VARCHAR(50)  NOT NULL
);

CREATE TABLE produtos (
    id_produto     INT           PRIMARY KEY,
    nome_produto   VARCHAR(100)  NOT NULL,
    id_categoria   INT           NULL REFERENCES categorias(id_categoria),
    preco          DECIMAL(10,2) NOT NULL,
    estoque        INT           NOT NULL
);

CREATE TABLE clientes (
    id_cliente      INT           PRIMARY KEY,
    nome            VARCHAR(100)  NOT NULL,
    email           VARCHAR(100)  NULL,
    cidade          VARCHAR(50)   NOT NULL,
    estado          CHAR(2)       NOT NULL,
    data_cadastro   DATE          NOT NULL,
    data_nascimento DATE          NOT NULL
);

CREATE TABLE vendedores (
    id_vendedor    INT           PRIMARY KEY,
    nome           VARCHAR(100)  NOT NULL,
    cargo          VARCHAR(50)   NOT NULL,
    salario        DECIMAL(10,2) NOT NULL,
    data_admissao  DATE          NOT NULL,
    id_gerente     INT           NULL REFERENCES vendedores(id_vendedor)
);

CREATE TABLE pedidos (
    id_pedido      INT          PRIMARY KEY,
    id_cliente     INT          NOT NULL REFERENCES clientes(id_cliente),
    id_vendedor    INT          NULL REFERENCES vendedores(id_vendedor),
    data_pedido    DATE         NOT NULL,
    status         VARCHAR(20)  NOT NULL
);

CREATE TABLE itens_pedido (
    id_item        INT           PRIMARY KEY,
    id_pedido      INT           NOT NULL REFERENCES pedidos(id_pedido),
    id_produto     INT           NOT NULL REFERENCES produtos(id_produto),
    quantidade     INT           NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL
);

CREATE TABLE faixas_preco (
    id_faixa       INT           PRIMARY KEY,
    nome_faixa     VARCHAR(30)   NOT NULL,
    preco_min      DECIMAL(10,2) NOT NULL,
    preco_max      DECIMAL(10,2) NOT NULL
);

-- 3) Insere os dados
-- categorias (6 linhas)
INSERT INTO categorias (id_categoria, nome_categoria) VALUES
    (1, 'Eletrônicos'),
    (2, 'Informática'),
    (3, 'Livros'),
    (4, 'Casa e Cozinha'),
    (5, 'Esportes'),
    (6, 'Brinquedos');

-- produtos (24 linhas)
INSERT INTO produtos (id_produto, nome_produto, id_categoria, preco, estoque) VALUES
    (1, 'Smartphone Galaxy A55', 1, 2199.90, 15),
    (2, 'Fone Bluetooth JBL Tune', 1, 299.90, 40),
    (3, 'Smart TV 50 polegadas', 1, 2799.00, 8),
    (4, 'Caixa de Som Portátil', 1, 449.90, 0),
    (5, 'Carregador Turbo USB-C', 1, 89.90, 120),
    (6, 'Notebook Dell Inspiron', 2, 4299.00, 6),
    (7, 'Mouse sem Fio Logitech', 2, 119.90, 55),
    (8, 'Teclado Mecânico RGB', 2, 349.90, 22),
    (9, 'Monitor 27 polegadas', 2, 1499.00, 10),
    (10, 'SSD 1TB NVMe', 2, 459.90, 0),
    (11, 'Mochila para Notebook', 2, 189.90, 33),
    (12, 'Livro SQL para Iniciantes', 3, 79.90, 60),
    (13, 'Livro Python na Prática', 3, 99.90, 35),
    (14, 'Livro Estatística Básica', 3, 69.90, 18),
    (15, 'Livro Power BI do Zero', 3, 89.90, 25),
    (16, 'Air Fryer 4L', 4, 399.90, 14),
    (17, 'Cafeteira Expresso', 4, 699.00, 5),
    (18, 'Jogo de Panelas Inox', 4, 549.90, 0),
    (19, 'Liquidificador 1200W', 4, 229.90, 20),
    (20, 'Tênis de Corrida', 5, 379.90, 30),
    (21, 'Bola de Futebol Oficial', 5, 149.90, 45),
    (22, 'Kit Halteres 10kg', 5, 259.90, 12),
    (23, 'Garrafa Térmica 1L', 5, 59.90, 80),
    (24, 'Vale-Presente R$ 100', NULL, 100.00, 999);

-- clientes (20 linhas)
INSERT INTO clientes (id_cliente, nome, email, cidade, estado, data_cadastro, data_nascimento) VALUES
    (1, 'Ana Souza', 'ana.souza@gmail.com', 'São Paulo', 'SP', '2024-01-15', '1995-03-12'),
    (2, 'Bruno Lima', 'bruno.lima@hotmail.com', 'Curitiba', 'PR', '2024-02-03', '1988-07-25'),
    (3, 'Carla Mendes', 'carla.mendes@gmail.com', 'Rio de Janeiro', 'RJ', '2024-02-20', '2000-11-02'),
    (4, 'Diego Rocha', NULL, 'Belo Horizonte', 'MG', '2024-03-08', '1992-05-30'),
    (5, 'Eduarda Alves', 'duda.alves@outlook.com', 'Curitiba', 'PR', '2024-03-22', '1998-01-19'),
    (6, 'Felipe Costa', 'felipe.costa@gmail.com', 'Porto Alegre', 'RS', '2024-04-10', '1985-09-14'),
    (7, 'Gabriela Martins', 'gabi.martins@hotmail.com', 'São Paulo', 'SP', '2024-05-05', '2001-06-08'),
    (8, 'Henrique Dias', 'henrique.dias@gmail.com', 'Florianópolis', 'SC', '2024-05-18', '1990-12-01'),
    (9, 'Isabela Ferreira', NULL, 'Salvador', 'BA', '2024-06-02', '1997-04-23'),
    (10, 'João Pereira', 'joao.pereira@outlook.com', 'Recife', 'PE', '2024-06-30', '1983-08-17'),
    (11, 'Karina Ribeiro', 'karina.ribeiro@gmail.com', 'Curitiba', 'PR', '2024-07-12', '1999-02-28'),
    (12, 'Lucas Oliveira', 'lucas.oliveira@hotmail.com', 'São Paulo', 'SP', '2024-08-01', '1994-10-10'),
    (13, 'Mariana Gomes', 'mari.gomes@gmail.com', 'Belo Horizonte', 'MG', '2024-08-25', '2002-03-05'),
    (14, 'Nicolas Barbosa', 'nicolas.barbosa@outlook.com', 'Rio de Janeiro', 'RJ', '2024-09-14', '1989-07-07'),
    (15, 'Olivia Cardoso', NULL, 'Fortaleza', 'CE', '2024-10-03', '1996-12-20'),
    (16, 'Pedro Santos', 'pedro.santos@gmail.com', 'Curitiba', 'PR', '2024-11-11', '1987-05-16'),
    (17, 'Rafaela Nunes', 'rafa.nunes@hotmail.com', 'Porto Alegre', 'RS', '2025-01-09', '2003-09-09'),
    (18, 'Samuel Teixeira', 'samuel.teixeira@gmail.com', 'Manaus', 'AM', '2025-02-17', '1993-01-27'),
    (19, 'Tatiane Moreira', 'tati.moreira@outlook.com', 'São Paulo', 'SP', '2025-03-21', '1991-11-30'),
    (20, 'Vinicius Araujo', NULL, 'Goiânia', 'GO', '2025-04-05', '2000-08-13');

-- vendedores (6 linhas)
INSERT INTO vendedores (id_vendedor, nome, cargo, salario, data_admissao, id_gerente) VALUES
    (1, 'Roberta Almeida', 'Gerente de Vendas', 9500.00, '2019-03-01', NULL),
    (2, 'Marcos Vieira', 'Vendedor', 4200.00, '2021-06-15', 1),
    (3, 'Juliana Prado', 'Coordenadora de Vendas', 6500.00, '2020-09-01', 1),
    (4, 'Thiago Lopes', 'Vendedor', 3800.00, '2023-02-10', 3),
    (5, 'Camila Freitas', 'Vendedora', 3600.00, '2024-01-08', 3),
    (6, 'André Rezende', 'Vendedor', 3500.00, '2026-08-01', 3);

-- pedidos (40 linhas)
INSERT INTO pedidos (id_pedido, id_cliente, id_vendedor, data_pedido, status) VALUES
    (1, 1, 4, '2025-01-12', 'Entregue'),
    (2, 2, 1, '2025-01-31', 'Entregue'),
    (3, 3, 4, '2025-02-02', 'Entregue'),
    (4, 4, 4, '2025-02-05', 'Entregue'),
    (5, 5, 2, '2025-02-07', 'Entregue'),
    (6, 6, 1, '2025-04-05', 'Entregue'),
    (7, 7, 2, '2025-04-10', 'Entregue'),
    (8, 8, 4, '2025-04-11', 'Entregue'),
    (9, 9, NULL, '2025-04-15', 'Entregue'),
    (10, 10, 3, '2025-04-20', 'Entregue'),
    (11, 11, 1, '2025-04-20', 'Entregue'),
    (12, 12, 4, '2025-04-30', 'Entregue'),
    (13, 13, 4, '2025-05-28', 'Cancelado'),
    (14, 14, 1, '2025-06-14', 'Entregue'),
    (15, 15, 2, '2025-06-18', 'Entregue'),
    (16, 16, 2, '2025-07-28', 'Entregue'),
    (17, 17, 4, '2025-08-14', 'Cancelado'),
    (18, 15, 1, '2025-08-17', 'Entregue'),
    (19, 3, 4, '2025-08-19', 'Entregue'),
    (20, 2, 3, '2025-08-22', 'Entregue'),
    (21, 17, 3, '2025-09-01', 'Entregue'),
    (22, 4, 2, '2025-09-13', 'Entregue'),
    (23, 4, 2, '2025-10-14', 'Entregue'),
    (24, 5, 5, '2025-10-17', 'Entregue'),
    (25, 2, 1, '2025-10-17', 'Entregue'),
    (26, 14, 5, '2025-12-16', 'Entregue'),
    (27, 1, 5, '2025-12-20', 'Entregue'),
    (28, 2, NULL, '2026-01-30', 'Cancelado'),
    (29, 2, NULL, '2026-03-11', 'Entregue'),
    (30, 3, NULL, '2026-03-14', 'Entregue'),
    (31, 2, NULL, '2026-03-14', 'Entregue'),
    (32, 11, 3, '2026-04-10', 'Entregue'),
    (33, 4, 2, '2026-06-07', 'Cancelado'),
    (34, 3, 3, '2026-07-18', 'Entregue'),
    (35, 17, 2, '2026-07-18', 'Cancelado'),
    (36, 5, 4, '2026-08-03', 'Entregue'),
    (37, 9, 1, '2026-09-01', 'Enviado'),
    (38, 11, 3, '2026-09-02', 'Enviado'),
    (39, 1, 2, '2026-09-14', 'Enviado'),
    (40, 5, 5, '2026-10-22', 'Pendente');

-- itens_pedido (103 linhas)
INSERT INTO itens_pedido (id_item, id_pedido, id_produto, quantidade, preco_unitario) VALUES
    (1, 1, 2, 1, 299.90),
    (2, 1, 16, 2, 399.90),
    (3, 1, 20, 1, 379.90),
    (4, 2, 21, 1, 149.90),
    (5, 2, 7, 3, 119.90),
    (6, 2, 3, 1, 2799.00),
    (7, 3, 4, 1, 449.90),
    (8, 3, 13, 2, 99.90),
    (9, 4, 12, 3, 79.90),
    (10, 4, 7, 3, 119.90),
    (11, 4, 9, 3, 1499.00),
    (12, 5, 6, 2, 4299.00),
    (13, 5, 16, 1, 399.90),
    (14, 6, 2, 1, 299.90),
    (15, 6, 8, 2, 349.90),
    (16, 6, 23, 1, 59.90),
    (17, 7, 7, 3, 119.90),
    (18, 7, 17, 2, 699.00),
    (19, 7, 13, 1, 99.90),
    (20, 8, 20, 1, 379.90),
    (21, 8, 23, 3, 59.90),
    (22, 9, 12, 2, 79.90),
    (23, 9, 8, 1, 349.90),
    (24, 9, 5, 1, 89.90),
    (25, 9, 19, 1, 229.90),
    (26, 10, 22, 2, 259.90),
    (27, 10, 3, 2, 2799.00),
    (28, 10, 13, 2, 99.90),
    (29, 10, 21, 1, 149.90),
    (30, 11, 20, 1, 379.90),
    (31, 12, 15, 1, 89.90),
    (32, 12, 6, 3, 4299.00),
    (33, 12, 16, 3, 399.90),
    (34, 13, 19, 3, 229.90),
    (35, 13, 4, 1, 449.90),
    (36, 14, 12, 2, 79.90),
    (37, 14, 6, 2, 4299.00),
    (38, 15, 1, 1, 2199.90),
    (39, 15, 4, 1, 449.90),
    (40, 15, 12, 1, 79.90),
    (41, 15, 10, 2, 459.90),
    (42, 16, 3, 3, 2799.00),
    (43, 16, 20, 2, 379.90),
    (44, 16, 5, 2, 89.90),
    (45, 16, 21, 1, 149.90),
    (46, 17, 7, 2, 119.90),
    (47, 17, 20, 3, 379.90),
    (48, 17, 23, 3, 59.90),
    (49, 17, 10, 1, 459.90),
    (50, 18, 8, 1, 349.90),
    (51, 19, 21, 1, 149.90),
    (52, 19, 8, 1, 349.90),
    (53, 20, 11, 1, 189.90),
    (54, 21, 7, 1, 119.90),
    (55, 21, 20, 2, 379.90),
    (56, 21, 5, 2, 89.90),
    (57, 21, 17, 1, 699.00),
    (58, 22, 15, 3, 89.90),
    (59, 22, 23, 1, 59.90),
    (60, 22, 16, 3, 399.90),
    (61, 23, 4, 1, 449.90),
    (62, 23, 8, 2, 349.90),
    (63, 23, 7, 2, 119.90),
    (64, 24, 16, 2, 399.90),
    (65, 24, 8, 2, 349.90),
    (66, 24, 3, 1, 2799.00),
    (67, 25, 8, 1, 349.90),
    (68, 26, 13, 1, 99.90),
    (69, 26, 2, 2, 299.90),
    (70, 27, 10, 1, 459.90),
    (71, 27, 15, 1, 89.90),
    (72, 27, 20, 1, 379.90),
    (73, 27, 17, 1, 699.00),
    (74, 28, 11, 1, 189.90),
    (75, 29, 2, 1, 299.90),
    (76, 29, 19, 1, 229.90),
    (77, 30, 13, 2, 99.90),
    (78, 30, 4, 1, 449.90),
    (79, 31, 21, 1, 149.90),
    (80, 31, 23, 1, 59.90),
    (81, 31, 19, 3, 229.90),
    (82, 31, 11, 3, 189.90),
    (83, 32, 5, 1, 89.90),
    (84, 32, 10, 1, 459.90),
    (85, 32, 16, 2, 399.90),
    (86, 32, 11, 2, 189.90),
    (87, 33, 19, 1, 229.90),
    (88, 33, 9, 1, 1499.00),
    (89, 34, 6, 3, 4299.00),
    (90, 34, 16, 1, 399.90),
    (91, 34, 20, 2, 379.90),
    (92, 35, 4, 1, 449.90),
    (93, 35, 5, 1, 89.90),
    (94, 35, 9, 3, 1499.00),
    (95, 36, 11, 3, 189.90),
    (96, 36, 7, 3, 119.90),
    (97, 37, 2, 1, 299.90),
    (98, 37, 3, 1, 2799.00),
    (99, 37, 15, 1, 89.90),
    (100, 38, 16, 3, 399.90),
    (101, 38, 20, 2, 379.90),
    (102, 39, 20, 1, 379.90),
    (103, 39, 2, 2, 299.90);

-- faixas_preco (4 linhas)
INSERT INTO faixas_preco (id_faixa, nome_faixa, preco_min, preco_max) VALUES
    (1, 'Econômico', 0.00, 99.99),
    (2, 'Intermediário', 100.00, 499.99),
    (3, 'Premium', 500.00, 1999.99),
    (4, 'Luxo', 2000.00, 99999.99);

-- 4) Pronto! Teste com:
SELECT * FROM clientes;
