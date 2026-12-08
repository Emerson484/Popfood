-- 1. Tabela Cliente

CREATE TABLE Cliente (
    CPF VARCHAR(14) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Telefone VARCHAR(20),
    Senha_Hash VARCHAR(60) -- NULL para contas antigas ou catálogo sem acesso
);

-- 2. Tabela Feirante

CREATE TABLE Feirante (
    CPF VARCHAR(14) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Telefone VARCHAR(20),
    Senha_Hash VARCHAR(60) -- NULL para contas antigas ou catálogo sem acesso
);

-- 3. Tabela Produto 

CREATE TABLE Produto (
    ID_Produto SERIAL PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    Preco DECIMAL(10, 2) NOT NULL,
    CONSTRAINT chk_produto_preco CHECK (Preco > 0),
    CPF_Feirante VARCHAR(14) NOT NULL,
    CONSTRAINT fk_produto_feirante FOREIGN KEY (CPF_Feirante) 
        REFERENCES Feirante(CPF) ON DELETE CASCADE
);

-- 4. Tabela Pedido 

CREATE TABLE Pedido (
    ID_Pedido SERIAL PRIMARY KEY,
    Data_Pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Status VARCHAR(30) NOT NULL,
    Valor_Total DECIMAL(10, 2) NOT NULL,
    CONSTRAINT chk_pedido_valor_total CHECK (Valor_Total >= 0),
    CPF_Cliente VARCHAR(14) NOT NULL,
    CONSTRAINT fk_pedido_cliente FOREIGN KEY (CPF_Cliente) 
        REFERENCES Cliente(CPF) ON DELETE RESTRICT
);

-- 5. Tabela Item_Pedido 

CREATE TABLE Item_Pedido (
    ID_Pedido_Produto SERIAL PRIMARY KEY,
    Quantidade DECIMAL(10, 3) NOT NULL,
    Preco_Unitario DECIMAL(10, 2) NOT NULL,
    CONSTRAINT chk_item_quantidade CHECK (Quantidade > 0),
    CONSTRAINT chk_item_preco_unitario CHECK (Preco_Unitario > 0),
    ID_Pedido INT NOT NULL,
    ID_Produto INT NOT NULL,
    CONSTRAINT fk_item_pedido FOREIGN KEY (ID_Pedido) 
        REFERENCES Pedido(ID_Pedido) ON DELETE CASCADE,
    CONSTRAINT fk_item_produto FOREIGN KEY (ID_Produto) 
        REFERENCES Produto(ID_Produto) ON DELETE RESTRICT
);

-- 6. Dados iniciais
-- Feirante "PopFood": dono do catálogo inicial de produtos
-- (Produto.CPF_Feirante é NOT NULL, então todo produto precisa de um feirante)
INSERT INTO Feirante (CPF, Nome, Email, Telefone)
VALUES ('000.000.000-00', 'PopFood', 'contato@popfood.com', NULL);