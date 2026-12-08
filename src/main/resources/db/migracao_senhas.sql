-- Executar no banco popfood existente, antes de iniciar a versão com BCrypt.
-- Não apaga usuários, produtos nem pedidos. Contas antigas ficam sem acesso por senha.
BEGIN;
ALTER TABLE public.cliente ADD COLUMN IF NOT EXISTS senha_hash VARCHAR(60);
ALTER TABLE public.feirante ADD COLUMN IF NOT EXISTS senha_hash VARCHAR(60);
COMMIT;
