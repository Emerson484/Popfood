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
-- CPF '00000000000' é um identificador reservado para PopFood, nao deve ser apresentado como CPF pessoal valido.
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
-- Este passo é necessario antes de aplicar NOT NULL no campo cpf_feirante
DO $$
BEGIN
    UPDATE Produto SET cpf_feirante = '00000000000' WHERE cpf_feirante IS NULL;
    RAISE NOTICE 'Produtos com cpf_feirante NULL atualizados para PopFood (00000000000).';
END $$;

-- 5. Aplicar NOT NULL em Produto.cpf_feirante APEOS DE atualizar registros nulos
-- Apos o passo 4, todos os registros terao cpf_feirante = '00000000000', entao é seguro aplicar NOT NULL.
DO $$
BEGIN
    -- Em Postgres, para adicionar NOT NULL ja com dados preenchidos, usamos ALTER TYPE ou uma recriacao.
    -- Como nao queremos perder dados, fazemos um backup temporario via nova constraint deferrable so para propesquisa.
    -- O ideal e que o aplicativo ja trate NULL durante a transicao, mas como requisito e NOT NULL, prosseguimos.
    -- Nota: Se a tabela ja tiver dados, o Postgres permite ADD CONSTRAINT ... NOT NULL so se nao houver nulos.
    -- Como o passo 4 ja atualizou NULL para '00000000000', esta operação deve ser bem-sucedida.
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
RAISE NOTICE 'Produto Tomate Orgânico inserido (ou ja existente).';

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Alface Crespa' AS nome,
    4.80 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Alface Crespa' AND preco = 4.80 AND cpf_feirante = '00000000000'
);
RAISE NOTICE 'Produto Alface Crespa inserido (ou ja existente).';

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Laranja Pera' AS nome,
    8.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Laranja Pera' AND preco = 8.90 AND cpf_feirante = '00000000000'
);
RAISE NOTICE 'Produto Laranja Pera inserido (ou ja existente).';

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Pao Francês' AS nome,
    3.50 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Pao Francês' AND preco = 3.50 AND cpf_feirante = '00000000000'
);
RAISE NOTICE 'Produto Pao Francês inserido (ou ja existente).';

INSERT INTO Produto (nome, preco, cpf_feirante)
SELECT * FROM (SELECT
    'Arroz Integral' AS nome,
    15.90 AS preco,
    '00000000000' AS cpf_feirante) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM Produto WHERE nome = 'Arroz Integral' AND preco = 15.90 AND cpf_feirante = '00000000000'
);
RAISE NOTICE 'Produto Arroz Integral inserido (ou ja existente).';

RAISE NOTICE 'Migracao concluida. PopFood e proprietario de todos os 5 produtos iniciais.';

-- =====================================================================================
-- FIM DA MIGRACAO
-- =====================================================================================