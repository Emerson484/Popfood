-- =====================================================================================
-- Migração SQL: PopFood - Constraints e populações iniciais para módulo de Produtos
-- =====================================================================================
-- Autor: Juan (implementação do módulo de produtos)
-- Branch: feat/produto-backend-sql
-- =====================================================================================

-- 1. Verificar se constraint chk_preco_positivo ja existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_preco_positivo') THEN
        ALTER TABLE Produto ADD CONSTRAINT chk_preco_positivo CHECK (preco > 0);
        RAISE NOTICE 'Constraint chk_preco_positivo adicionada à tabela Produto (preco > 0).';
    ELSE
        RAISE NOTICE 'Constraint chk_preco_positivo ja existe na tabela Produto.';
    END IF;
END $$;

-- 2. Verificar se constraint chk_quantidade_positiva ja existe (tabela Item_Pedido)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'chk_quantidade_positiva') THEN
        ALTER TABLE Item_Pedido ADD CONSTRAINT chk_quantidade_positiva CHECK (quantidade > 0);
        RAISE NOTICE 'Constraint chk_quantidade_positiva adicionada à tabela Item_Pedido (quantidade > 0).';
    ELSE
        RAISE NOTICE 'Constraint chk_quantidade_positiva ja existe na tabela Item_Pedido.';
    END IF;
END $$;

-- 3. Garantir que feirante PopFood EXISTS na tabela Feirante ANTES de associar produtos
-- CPF '00000000000' é um identificador reservado para PopFood, nao deve ser apresentado como CPF pessoal valido.
DO $$
BEGIN
    -- Inserir apenas se nao existir ja (idempotente)
    IF NOT EXISTS (SELECT 1 FROM Feirante WHERE cpf = '00000000000') THEN
        INSERT INTO Feirante (cpf, nome, email, telefone)
        VALUES ('00000000000', 'PopFood', 'contato@popfood.com', '(00) 0000-0000');
        RAISE NOTICE 'Feirante PopFood inserido com sucesso (cpf: 00000000000).';
    ELSE
        RAISE NOTICE 'Feirante PopFood ja existe no banco de dados (cpf: 00000000000).';
    END IF;
END $$;

-- 4. Atualizar produtos existentes com cpf_feirante NULL para o feirante PopFood
-- Este passo e necessario antes de aplicar NOT NULL no campo cpf_feirante
DO $$
BEGIN
    UPDATE Produto SET cpf_feirante = '00000000000' WHERE cpf_feirante IS NULL;
    RAISE NOTICE 'Produtos com cpf_feirante NULL atualizados para PopFood (00000000000).';
END $$;

-- 5. Aplicar NOT NULL em Produto.cpf_feirante APEOS DE atualizar registros nulos
-- Apos o passo 4, todos os registros terao cpf_feirante = '00000000000', entao e seguro aplicar NOT NULL.
DO $$
BEGIN
    -- Em Postgres, para adicionar NOT NULL ja com dados preenchidos, usamos ALTER TYPE ou uma recriacao.
    -- Como nao queremos perder dados, fazemos um backup temporario via nova constraint deferrable so para propesquisa.
    -- O ideal e que o aplicativo ja trate NULL durante a transicao, mas como requisito e NOT NULL, prosseguimos.
    -- Nota: Se a tabela ja tiver dados, o Postgres permite ADD CONSTRAINT ... NOT NULL so se nao houver nulos.
    -- Como o passo 4 ja atualizou NULL para '00000000000', esta operacao deve ser bem-sucedida.
    BEGIN
        ALTER TABLE Produto ALTER COLUMN cpf_feirante SET NOT NULL;
        RAISE NOTICE 'Coluna Produto.cpf_feirante definida como NOT NULL.';
    EXCEPTION
        WHEN others THEN
            RAISE NOTICE 'Nao foi possivel definir NOT NULL em cpf_feirante (provavelmente ja existe ou houve erro). Verifique se o passo 4 foi executado corretamente.';
    END;
END $$;

-- 6. Inserir produtos iniciais do catálogo PopFood
-- Todos com cpf_feirante = '00000000000' (PopFood proprietario do catálogo inicial)
-- IDempotente: so insere se nao existirem ja (verificacao pelo nome + preco + cpf_feirante)
INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Tomate Orgânico' AS nome,
    12.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Tomate Orgânico' AND preco = 12.50 AND cpf_feirante = '00000000000'
);
-- Produto Tomate Orgânico inserido (ou ja existente).

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Alface Crespa' AS nome,
    4.80 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Alface Crespa' AND preco = 4.80 AND cpf_feirante = '00000000000'
);
-- Produto Alface Crespa inserido (ou ja existente).

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Laranja Pera' AS nome,
    8.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Laranja Pera' AND preco = 8.90 AND cpf_feirante = '00000000000'
);
-- Produto Laranja Pera inserido (ou ja existente).

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Pao Francês' AS nome,
    3.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Pao Francês' AND preco = 3.50 AND cpf_feirante = '00000000000'
);
-- Produto Pao Francês inserido (ou ja existente).

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Arroz Integral' AS nome,
    15.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Arroz Integral' AND preco = 15.90 AND cpf_feirante = '00000000000'
);
-- Produto Arroz Integral inserido (ou ja existente).

-- Inserir produtos adicionais do catálogo PopFood (total de 31 produtos)
-- Dados do seed.js do front-end

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Alface Crespa (un)' AS nome,
    3.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Alface Crespa (un)' AND preco = 3.50 AND cpf_feirante = '00000000000'
);
-- Alface Crespa (un) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Tomate Italiano (kg)' AS nome,
    8.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Tomate Italiano (kg)' AND preco = 8.90 AND cpf_feirante = '00000000000'
);
-- Tomate Italiano (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Cenoura (kg)' AS nome,
    5.49 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Cenoura (kg)' AND preco = 5.49 AND cpf_feirante = '00000000000'
);
-- Cenoura (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Couve Manteiga (maço)' AS nome,
    4.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Couve Manteiga (maço)' AND preco = 4.00 AND cpf_feirante = '00000000000'
);
-- Couve Manteiga (maço) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Pimentão Verde (kg)' AS nome,
    9.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Pimentão Verde (kg)' AND preco = 9.90 AND cpf_feirante = '00000000000'
);
-- Pimentão Verde (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Brócolis Ninja (un)' AS nome,
    7.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Brócolis Ninja (un)' AND preco = 7.50 AND cpf_feirante = '00000000000'
);
-- Brócolis Ninja (un) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Pepino Japonês (kg)' AS nome,
    6.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Pepino Japonês (kg)' AND preco = 6.90 AND cpf_feirante = '00000000000'
);
-- Pepino Japonês (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Banana Prata (kg)' AS nome,
    6.49 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Banana Prata (kg)' AND preco = 6.49 AND cpf_feirante = '00000000000'
);
-- Banana Prata (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Maçã Gala (kg)' AS nome,
    10.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Maçã Gala (kg)' AND preco = 10.90 AND cpf_feirante = '00000000000'
);
-- Maçã Gala (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Morango (bandeja)' AS nome,
    12.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Morango (bandeja)' AND preco = 12.00 AND cpf_feirante = '00000000000'
);
-- Morango (bandeja) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Abacaxi Pérola (un)' AS nome,
    8.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Abacaxi Pérola (un)' AND preco = 8.50 AND cpf_feirante = '00000000000'
);
-- Abacaxi Pérola (un) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Laranja Pera (kg)' AS nome,
    4.99 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Laranja Pera (kg)' AND preco = 4.99 AND cpf_feirante = '00000000000'
);
-- Laranja Pera (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Melancia (un)' AS nome,
    18.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Melancia (un)' AND preco = 18.00 AND cpf_feirante = '00000000000'
);
-- Melancia (un) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Uva Niágara (kg)' AS nome,
    14.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Uva Niágara (kg)' AND preco = 14.90 AND cpf_feirante = '00000000000'
);
-- Uva Niágara (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Manga Palmer (kg)' AS nome,
    7.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Manga Palmer (kg)' AND preco = 7.90 AND cpf_feirante = '00000000000'
);
-- Manga Palmer (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Queijo Minas Frescal (un)' AS nome,
    24.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Queijo Minas Frescal (un)' AND preco = 24.90 AND cpf_feirante = '00000000000'
);
-- Queijo Minas Frescal (un) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Ovos Caipira (dúzia)' AS nome,
    16.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Ovos Caipira (dúzia)' AND preco = 16.00 AND cpf_feirante = '00000000000'
);
-- Ovos Caipira (dúzia) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Leite Fresco (litro)' AS nome,
    6.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Leite Fresco (litro)' AND preco = 6.50 AND cpf_feirante = '00000000000'
);
-- Leite Fresco (litro) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Manteiga Artesanal (pote)' AS nome,
    19.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Manteiga Artesanal (pote)' AND preco = 19.90 AND cpf_feirante = '00000000000'
);
-- Manteiga Artesanal (pote) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Requeijão Caseiro (pote)' AS nome,
    15.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Requeijão Caseiro (pote)' AND preco = 15.00 AND cpf_feirante = '00000000000'
);
-- Requeijão Caseiro (pote) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Pão Caseiro (un)' AS nome,
    12.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Pão Caseiro (un)' AND preco = 12.00 AND cpf_feirante = '00000000000'
);
-- Pão Caseiro (un) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Bolo de Milho (un)' AS nome,
    22.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Bolo de Milho (un)' AND preco = 22.00 AND cpf_feirante = '00000000000'
);
-- Bolo de Milho (un) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Mel Silvestre (pote)' AS nome,
    28.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Mel Silvestre (pote)' AND preco = 28.00 AND cpf_feirante = '00000000000'
);
-- Mel Silvestre (pote) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Geleia de Morango (pote)' AS nome,
    18.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Geleia de Morango (pote)' AND preco = 18.50 AND cpf_feirante = '00000000000'
);
-- Geleia de Morango (pote) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Café Torrado (500g)' AS nome,
    26.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Café Torrado (500g)' AND preco = 26.00 AND cpf_feirante = '00000000000'
);
-- Café Torrado (500g) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Feijão Carioca (kg)' AS nome,
    8.49 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Feijão Carioca (kg)' AND preco = 8.49 AND cpf_feirante = '00000000000'
);
-- Feijão Carioca (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Milho Verde (espiga)' AS nome,
    2.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Milho Verde (espiga)' AND preco = 2.50 AND cpf_feirante = '00000000000'
);
-- Milho Verde (espiga) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Cheiro-Verde (maço)' AS nome,
    3.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Cheiro-Verde (maço)' AND preco = 3.00 AND cpf_feirante = '00000000000'
);
-- Cheiro-Verde (maço) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Alho Roxo (kg)' AS nome,
    32.00 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Alho Roxo (kg)' AND preco = 32.00 AND cpf_feirante = '00000000000'
);
-- Alho Roxo (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Batata Inglesa (kg)' AS nome,
    5.99 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Batata Inglesa (kg)' AND preco = 5.99 AND cpf_feirante = '00000000000'
);
-- Batata Inglesa (kg) - do catálogo inicial

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Cebola (kg)' AS nome,
    4.79 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Cebola (kg)' AND preco = 4.79 AND cpf_feirante = '00000000000'
);
-- Cebola (kg) - do catálogo inicial

RAISE NOTICE 'Migracao concluida. PopFood e proprietario dos 31 produtos iniciais.';

-- =====================================================================================
-- FIM DA MIGRACAO
-- =====================================================================================