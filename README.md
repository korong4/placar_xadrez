# IFestival Esportivo — Torneio de Xadrez

Sistema de gerenciamento de torneio de xadrez no sistema suíço, com emparceiramento automático sem repetição de confrontos, registro de resultados, classificação com desempates (confronto direto, Buchholz e Sonneborn-Berger) e entrada de participantes durante o torneio. Funciona no navegador, sem instalação e sem internet depois de aberto.

## Como abrir

- **Localmente:** mantenha `index.html`, `style.css` e `script.js` na mesma pasta e abra o `index.html` no navegador.
- **Online (GitHub Pages):** no repositório, acesse Settings > Pages, escolha a branch `main` e a pasta `/ (root)` e salve. O endereço do site aparece na mesma tela.

## Como utilizar

1. Em **Configuração**, cadastre de 7 a 12 participantes e confira o número de rodadas.
2. Clique em **Iniciar torneio**. A primeira rodada é sorteada.
3. **Emparceiramentos**: consulte mesas, cores e BYE de cada rodada.
4. **Resultados**: registre 1 - 0, ½ - ½ ou 0 - 1. Clicar de novo no resultado selecionado o limpa.
5. Com todos os resultados registrados, clique em **Gerar próxima rodada**.
6. Para incluir alguém durante o torneio, use **＋ Novo participante**.
7. **Classificação**: acompanhe os pontos, exporte em CSV ou imprima.

Os dados ficam salvos no navegador usado. Use **Exportar torneio (JSON)** em Configuração para guardar uma cópia e **Importar torneio** para restaurá-la.
