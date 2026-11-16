package com.popFood.view;

import com.popFood.controller.ClienteController;
import com.popFood.controller.FeiranteController;
import com.popFood.controller.ItemPedidoController;
import com.popFood.controller.PedidoController;
import com.popFood.controller.ProdutoController;

import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JComboBox;
import javax.swing.JComponent;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JSplitPane;
import javax.swing.JTabbedPane;
import javax.swing.JTable;
import javax.swing.JTextField;
import javax.swing.ListSelectionModel;
import javax.swing.border.Border;
import javax.swing.table.DefaultTableModel;
import javax.swing.table.JTableHeader;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.Insets;
import java.awt.RenderingHints;

public class TelaPrincipal extends JFrame {

    private static final long serialVersionUID = 1L;

    private static final Color COR_HEADER_FUNDO = new Color(34, 87, 60);
    private static final Color COR_HEADER_TEXTO = Color.WHITE;
    private static final Color COR_SUBTITULO = new Color(214, 232, 221);
    private static final Color COR_BORDA = new Color(210, 214, 220);
    private static final Color COR_CAMPO_BLOQUEADO = new Color(242, 244, 247);
    private static final Color COR_TABELA_CABECALHO = new Color(238, 242, 245);
    private static final Color COR_PLACEHOLDER = new Color(145, 152, 161);

    private transient ClienteController clienteController;
    private transient FeiranteController feiranteController;
    private transient ProdutoController produtoController;
    private transient PedidoController pedidoController;
    private transient ItemPedidoController itemPedidoController;

    private JTabbedPane tabbedPane;

    // Clientes
    private JTextField txtClienteCpf;
    private JTextField txtClienteNome;
    private JTextField txtClienteEmail;
    private JTextField txtClienteTelefone;
    private JTextField txtBuscaCliente;
    private JTable tblClientes;

    // Feirantes
    private JTextField txtFeiranteCpf;
    private JTextField txtFeiranteNome;
    private JTextField txtFeiranteEmail;
    private JTextField txtFeiranteTelefone;
    private JTextField txtBuscaFeirante;
    private JTable tblFeirantes;

    // Produtos
    private JTextField txtProdutoId;
    private JTextField txtProdutoNome;
    private JTextField txtProdutoPreco;
    private JComboBox<String> cmbProdutoFeirante;
    private JTextField txtBuscaProduto;
    private JTable tblProdutos;

    // Pedidos (Lado Esquerdo - Montagem / PDV)
    private JTextField txtPedidoCpfCliente;
    private JComboBox<String> cmbPedidoStatus;
    private JTextField txtPedidoId;
    private JTextField txtPedidoData;
    private JTextField txtPedidoValorTotal;
    private JComboBox<String> cmbItemProduto;
    private JTextField txtItemQuantidade;
    private JTable tblItensPedido;

    // Pedidos (Lado Direito - Histórico)
    private JTextField txtBuscaPedido;
    private JTable tblPedidos;

    public TelaPrincipal() {
        this.clienteController = new ClienteController();
        this.feiranteController = new FeiranteController();
        this.produtoController = new ProdutoController();
        this.pedidoController = new PedidoController();
        this.itemPedidoController = new ItemPedidoController();

        inicializarComponentes();
    }

    private void inicializarComponentes() {
        setTitle("popFood - Sistema de Gestão de Feira");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(1000, 680);
        setMinimumSize(new Dimension(920, 620));
        setLocationRelativeTo(null);
        setLayout(new BorderLayout());

        add(criarCabecalho(), BorderLayout.NORTH);

        tabbedPane = new JTabbedPane();
        tabbedPane.setFont(new Font("SansSerif", Font.PLAIN, 13));
        tabbedPane.setBorder(BorderFactory.createEmptyBorder(8, 12, 12, 12));

        tabbedPane.addTab("Clientes", criarAbaClientes());
        tabbedPane.addTab("Feirantes", criarAbaFeirantes());
        tabbedPane.addTab("Produtos", criarAbaProdutos());
        tabbedPane.addTab("Pedidos", criarAbaPedidos());

        add(tabbedPane, BorderLayout.CENTER);
    }

    private JPanel criarCabecalho() {
        JPanel painelHeader = new JPanel(new BorderLayout());
        painelHeader.setBackground(COR_HEADER_FUNDO);
        painelHeader.setBorder(BorderFactory.createEmptyBorder(14, 18, 14, 18));

        JLabel lblTitulo = new JLabel("popFood - Sistema de Gestão de Feira");
        lblTitulo.setFont(new Font("SansSerif", Font.BOLD, 20));
        lblTitulo.setForeground(COR_HEADER_TEXTO);

        JLabel lblSubtitulo = new JLabel("Controle integrado de clientes, feirantes, produtos e pedidos");
        lblSubtitulo.setFont(new Font("SansSerif", Font.PLAIN, 12));
        lblSubtitulo.setForeground(COR_SUBTITULO);

        JPanel painelTextos = new JPanel(new BorderLayout(0, 3));
        painelTextos.setOpaque(false);
        painelTextos.add(lblTitulo, BorderLayout.NORTH);
        painelTextos.add(lblSubtitulo, BorderLayout.SOUTH);

        painelHeader.add(painelTextos, BorderLayout.WEST);
        return painelHeader;
    }

    private JPanel criarAbaClientes() {
        txtClienteCpf = criarCampoTexto("000.000.000-00");
        txtClienteNome = criarCampoTexto("Nome completo do cliente");
        txtClienteEmail = criarCampoTexto("email@exemplo.com");
        txtClienteTelefone = criarCampoTexto("(00) 00000-0000");
        txtBuscaCliente = criarCampoTexto("Buscar por nome ou CPF/ID...");
        tblClientes = criarTabelaPadrao(new String[] { "CPF", "Nome", "E-mail", "Telefone" });

        JPanel painelFormulario = criarPainelGradeCampos(
                "Cadastro / Edição de Cliente",
                new String[] { "CPF:", "Nome:", "E-mail:", "Telefone:" },
                new JComponent[] { txtClienteCpf, txtClienteNome, txtClienteEmail, txtClienteTelefone });

        return montarAbaListagemPadrao(painelFormulario, txtBuscaCliente, tblClientes);
    }

    private JPanel criarAbaFeirantes() {
        txtFeiranteCpf = criarCampoTexto("000.000.000-00");
        txtFeiranteNome = criarCampoTexto("Nome completo do feirante");
        txtFeiranteEmail = criarCampoTexto("email@exemplo.com");
        txtFeiranteTelefone = criarCampoTexto("(00) 00000-0000");
        txtBuscaFeirante = criarCampoTexto("Buscar por nome ou CPF/ID...");
        tblFeirantes = criarTabelaPadrao(new String[] { "CPF", "Nome", "E-mail", "Telefone" });

        JPanel painelFormulario = criarPainelGradeCampos(
                "Cadastro / Edição de Feirante",
                new String[] { "CPF:", "Nome:", "E-mail:", "Telefone:" },
                new JComponent[] { txtFeiranteCpf, txtFeiranteNome, txtFeiranteEmail, txtFeiranteTelefone });

        return montarAbaListagemPadrao(painelFormulario, txtBuscaFeirante, tblFeirantes);
    }

    private JPanel criarAbaProdutos() {
        txtProdutoId = criarCampoBloqueado("Gerado automaticamente");
        txtProdutoNome = criarCampoTexto("Ex.: Maçã Gala, Alface Crespa...");
        txtProdutoPreco = criarCampoTexto("0,00");
        cmbProdutoFeirante = new JComboBox<>(new String[] { "Selecione um feirante..." });
        cmbProdutoFeirante.setPreferredSize(new Dimension(220, 28));
        txtBuscaProduto = criarCampoTexto("Buscar por nome ou CPF/ID...");
        tblProdutos = criarTabelaPadrao(new String[] { "ID Produto", "Nome", "Preço", "CPF Feirante" });

        JPanel painelFormulario = criarPainelGradeCampos(
                "Cadastro / Edição de Produto",
                new String[] { "ID Produto:", "Nome:", "Preço (R$):", "Feirante:" },
                new JComponent[] { txtProdutoId, txtProdutoNome, txtProdutoPreco, cmbProdutoFeirante });

        return montarAbaListagemPadrao(painelFormulario, txtBuscaProduto, tblProdutos);
    }

    private JPanel criarPainelGradeCampos(String titulo, String[] rotulos, JComponent[] campos) {
        JPanel painel = new JPanel(new GridBagLayout());
        painel.setBorder(criarBordaComTitulo(titulo));

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(6, 8, 6, 12);
        gbc.anchor = GridBagConstraints.WEST;

        for (int i = 0; i < rotulos.length; i++) {
            int colunaBase = (i % 2) * 2;
            int linha = i / 2;

            gbc.gridx = colunaBase;
            gbc.gridy = linha;
            gbc.weightx = 0;
            gbc.fill = GridBagConstraints.NONE;
            JLabel lbl = new JLabel(rotulos[i]);
            lbl.setFont(new Font("SansSerif", Font.BOLD, 12));
            painel.add(lbl, gbc);

            gbc.gridx = colunaBase + 1;
            gbc.weightx = 1.0;
            gbc.fill = GridBagConstraints.HORIZONTAL;
            painel.add(campos[i], gbc);
        }

        return painel;
    }

    private JPanel montarAbaListagemPadrao(JPanel painelFormulario, JTextField campoBusca, JTable tabela) {
        JPanel barraAcoes = criarBarraAcoesEBusca(campoBusca);

        JPanel blocoSuperior = new JPanel(new BorderLayout(0, 10));
        blocoSuperior.add(painelFormulario, BorderLayout.NORTH);
        blocoSuperior.add(barraAcoes, BorderLayout.SOUTH);

        JScrollPane scrollTabela = new JScrollPane(tabela);
        scrollTabela.setBorder(criarBordaComTitulo("Registros Cadastrados"));

        JPanel aba = new JPanel(new BorderLayout(0, 10));
        aba.setBorder(BorderFactory.createEmptyBorder(12, 12, 12, 12));
        aba.add(blocoSuperior, BorderLayout.NORTH);
        aba.add(scrollTabela, BorderLayout.CENTER);

        return aba;
    }

    private JPanel criarBarraAcoesEBusca(JTextField campoBusca) {
        JPanel painelBotoes = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 0));
        painelBotoes.add(criarBotao("Salvar"));
        painelBotoes.add(criarBotao("Atualizar"));
        painelBotoes.add(criarBotao("Excluir"));
        painelBotoes.add(criarBotao("Limpar"));

        campoBusca.setPreferredSize(new Dimension(230, 30));

        JPanel painelBusca = new JPanel(new FlowLayout(FlowLayout.RIGHT, 8, 0));
        painelBusca.add(campoBusca);
        painelBusca.add(criarBotao("Buscar"));

        JPanel barra = new JPanel(new BorderLayout(12, 0));
        barra.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(COR_BORDA),
                BorderFactory.createEmptyBorder(8, 8, 8, 8)));
        barra.add(painelBotoes, BorderLayout.WEST);
        barra.add(painelBusca, BorderLayout.EAST);

        return barra;
    }

    private JPanel criarAbaPedidos() {
        JPanel painelEsquerdo = criarPainelMontagemPedido();
        JPanel painelDireito = criarPainelHistoricoPedidos();

        JSplitPane splitPane = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT, painelEsquerdo, painelDireito);
        splitPane.setResizeWeight(0.55);
        splitPane.setDividerLocation(530);
        splitPane.setContinuousLayout(true);
        splitPane.setBorder(null);

        JPanel aba = new JPanel(new BorderLayout());
        aba.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        aba.add(splitPane, BorderLayout.CENTER);
        return aba;
    }

    private JPanel criarPainelMontagemPedido() {
        JPanel painelDadosPedido = criarPainelDadosPedido();
        JPanel painelItens = criarPainelItensPedido();
        JPanel painelAcoesPedido = criarPainelBotoesFinaisPedido();

        JPanel painelEsquerdo = new JPanel(new BorderLayout(0, 10));
        painelEsquerdo.setBorder(BorderFactory.createEmptyBorder(0, 0, 0, 8));
        painelEsquerdo.add(painelDadosPedido, BorderLayout.NORTH);
        painelEsquerdo.add(painelItens, BorderLayout.CENTER);
        painelEsquerdo.add(painelAcoesPedido, BorderLayout.SOUTH);

        return painelEsquerdo;
    }

    private JPanel criarPainelDadosPedido() {
        txtPedidoCpfCliente = criarCampoTexto("000.000.000-00");
        cmbPedidoStatus = new JComboBox<>(new String[] {
                "Em Separação",
                "Saiu para Entrega",
                "Entregue",
                "Cancelado"
        });
        cmbPedidoStatus.setPreferredSize(new Dimension(160, 28));

        txtPedidoId = criarCampoBloqueado("Gerado automaticamente");
        txtPedidoData = criarCampoBloqueado("Automática");
        txtPedidoValorTotal = criarCampoBloqueado("0,00");

        JPanel painelCpf = new JPanel(new BorderLayout(6, 0));
        painelCpf.add(txtPedidoCpfCliente, BorderLayout.CENTER);
        painelCpf.add(criarBotao("Buscar Cliente"), BorderLayout.EAST);

        JPanel painel = new JPanel(new GridBagLayout());
        painel.setBorder(criarBordaComTitulo("Dados do Pedido"));

        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 6, 5, 8);
        gbc.anchor = GridBagConstraints.WEST;

        // Linha 0: CPF do Cliente + Buscar Cliente
        gbc.gridx = 0;
        gbc.gridy = 0;
        gbc.weightx = 0;
        gbc.fill = GridBagConstraints.NONE;
        painel.add(criarRotulo("CPF do Cliente:"), gbc);

        gbc.gridx = 1;
        gbc.gridwidth = 3;
        gbc.weightx = 1.0;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        painel.add(painelCpf, gbc);

        // Linha 1: ID Pedido e Data/Hora
        gbc.gridwidth = 1;
        gbc.gridx = 0;
        gbc.gridy = 1;
        gbc.weightx = 0;
        gbc.fill = GridBagConstraints.NONE;
        painel.add(criarRotulo("ID Pedido:"), gbc);

        gbc.gridx = 1;
        gbc.weightx = 0.5;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        painel.add(txtPedidoId, gbc);

        gbc.gridx = 2;
        gbc.weightx = 0;
        gbc.fill = GridBagConstraints.NONE;
        painel.add(criarRotulo("Data/Hora:"), gbc);

        gbc.gridx = 3;
        gbc.weightx = 0.5;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        painel.add(txtPedidoData, gbc);

        // Linha 2: Status e Valor Total
        gbc.gridx = 0;
        gbc.gridy = 2;
        gbc.weightx = 0;
        gbc.fill = GridBagConstraints.NONE;
        painel.add(criarRotulo("Status:"), gbc);

        gbc.gridx = 1;
        gbc.weightx = 0.5;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        painel.add(cmbPedidoStatus, gbc);

        gbc.gridx = 2;
        gbc.weightx = 0;
        gbc.fill = GridBagConstraints.NONE;
        painel.add(criarRotulo("Valor Total (R$):"), gbc);

        gbc.gridx = 3;
        gbc.weightx = 0.5;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        painel.add(txtPedidoValorTotal, gbc);

        return painel;
    }

    private JPanel criarPainelItensPedido() {
        cmbItemProduto = new JComboBox<>(new String[] { "Selecione um produto..." });
        cmbItemProduto.setPreferredSize(new Dimension(200, 28));
        txtItemQuantidade = criarCampoTexto("Ex.: 1.5");

        JPanel painelControlesItem = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(4, 6, 4, 6);
        gbc.anchor = GridBagConstraints.WEST;

        gbc.gridx = 0;
        gbc.gridy = 0;
        gbc.weightx = 0;
        painelControlesItem.add(criarRotulo("Produto:"), gbc);

        gbc.gridx = 1;
        gbc.weightx = 1.0;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        painelControlesItem.add(cmbItemProduto, gbc);

        gbc.gridx = 2;
        gbc.weightx = 0;
        gbc.fill = GridBagConstraints.NONE;
        painelControlesItem.add(criarRotulo("Quantidade (kg/un):"), gbc);

        gbc.gridx = 3;
        gbc.weightx = 0.35;
        gbc.fill = GridBagConstraints.HORIZONTAL;
        painelControlesItem.add(txtItemQuantidade, gbc);

        JPanel painelBotoesItem = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 4));
        painelBotoesItem.add(criarBotao("+ Adicionar Item"));
        painelBotoesItem.add(criarBotao("- Remover Item"));

        JPanel topoItens = new JPanel(new BorderLayout(0, 4));
        topoItens.add(painelControlesItem, BorderLayout.NORTH);
        topoItens.add(painelBotoesItem, BorderLayout.SOUTH);

        tblItensPedido = criarTabelaPadrao(new String[] { "ID Produto", "Produto", "Qtd", "Preço Unit.", "Subtotal" });
        JScrollPane scrollItens = new JScrollPane(tblItensPedido);

        JPanel painel = new JPanel(new BorderLayout(0, 6));
        painel.setBorder(criarBordaComTitulo("Itens do Pedido (Carrinho)"));
        painel.add(topoItens, BorderLayout.NORTH);
        painel.add(scrollItens, BorderLayout.CENTER);

        return painel;
    }

    private JPanel criarPainelBotoesFinaisPedido() {
        JPanel painel = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 4));
        painel.setBorder(BorderFactory.createLineBorder(COR_BORDA));
        painel.add(criarBotao("Finalizar Pedido"));
        painel.add(criarBotao("Atualizar Status"));
        painel.add(criarBotao("Excluir Pedido"));
        painel.add(criarBotao("Limpar"));
        return painel;
    }

    private JPanel criarPainelHistoricoPedidos() {
        txtBuscaPedido = criarCampoTexto("Buscar pedido por ID ou CPF do cliente...");

        JPanel painelBusca = new JPanel(new BorderLayout(8, 0));
        painelBusca.setBorder(BorderFactory.createEmptyBorder(2, 0, 6, 0));
        painelBusca.add(txtBuscaPedido, BorderLayout.CENTER);
        painelBusca.add(criarBotao("Buscar"), BorderLayout.EAST);

        tblPedidos = criarTabelaPadrao(
                new String[] { "ID Pedido", "Data/Hora", "CPF Cliente", "Status", "Valor Total" });
        JScrollPane scrollPedidos = new JScrollPane(tblPedidos);

        JPanel painelDireito = new JPanel(new BorderLayout(0, 6));
        painelDireito.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createEmptyBorder(0, 8, 0, 0),
                criarBordaComTitulo("Histórico de Pedidos")));
        painelDireito.add(painelBusca, BorderLayout.NORTH);
        painelDireito.add(scrollPedidos, BorderLayout.CENTER);

        return painelDireito;
    }

    private JLabel criarRotulo(String texto) {
        JLabel label = new JLabel(texto);
        label.setFont(new Font("SansSerif", Font.BOLD, 12));
        return label;
    }

    private JTextField criarCampoTexto(final String placeholder) {
        JTextField campo = new JTextField(16) {
            private static final long serialVersionUID = 1L;

            @Override
            protected void paintComponent(Graphics g) {
                super.paintComponent(g);
                if (getText().isEmpty() && placeholder != null && !placeholder.isEmpty()) {
                    Graphics2D g2 = (Graphics2D) g.create();
                    g2.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
                    g2.setColor(COR_PLACEHOLDER);
                    g2.setFont(getFont().deriveFont(Font.ITALIC));
                    FontMetrics fm = g2.getFontMetrics();
                    Insets insets = getInsets();
                    int y = (getHeight() - fm.getHeight()) / 2 + fm.getAscent();
                    g2.drawString(placeholder, insets.left + 2, y);
                    g2.dispose();
                }
            }
        };
        campo.setPreferredSize(new Dimension(180, 28));
        campo.setToolTipText(placeholder);
        return campo;
    }

    private JTextField criarCampoBloqueado(String textoInicial) {
        JTextField campo = new JTextField(textoInicial);
        campo.setEditable(false);
        campo.setFocusable(false);
        campo.setBackground(COR_CAMPO_BLOQUEADO);
        campo.setForeground(new Color(95, 102, 112));
        campo.setPreferredSize(new Dimension(160, 28));
        return campo;
    }

    private JButton criarBotao(String texto) {
        JButton botao = new JButton(texto);
        botao.setFocusPainted(false);
        botao.setPreferredSize(new Dimension(botao.getPreferredSize().width + 16, 30));
        return botao;
    }

    private JTable criarTabelaPadrao(String[] colunas) {
        DefaultTableModel modelo = new DefaultTableModel(colunas, 0) {
            private static final long serialVersionUID = 1L;

            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };

        JTable tabela = new JTable(modelo);
        tabela.setRowHeight(24);
        tabela.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        tabela.setFillsViewportHeight(true);
        tabela.setShowGrid(true);
        tabela.setGridColor(new Color(230, 233, 237));

        JTableHeader cabecalho = tabela.getTableHeader();
        cabecalho.setReorderingAllowed(false);
        cabecalho.setBackground(COR_TABELA_CABECALHO);
        cabecalho.setFont(new Font("SansSerif", Font.BOLD, 12));

        return tabela;
    }

    private Border criarBordaComTitulo(String titulo) {
        return BorderFactory.createCompoundBorder(
                BorderFactory.createTitledBorder(
                        BorderFactory.createLineBorder(COR_BORDA),
                        " " + titulo + " "),
                BorderFactory.createEmptyBorder(8, 10, 10, 10));
    }
}
