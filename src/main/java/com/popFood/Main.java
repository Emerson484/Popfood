package com.popFood;

import com.popFood.view.TelaPrincipal;

import javax.swing.SwingUtilities;
import javax.swing.UIManager;

public class Main {

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
            } catch (Exception e) {
                // Mantém o Look and Feel padrão caso o nativo não esteja disponível
            }

            TelaPrincipal tela = new TelaPrincipal();
            tela.setVisible(true);
        });
    }
}
