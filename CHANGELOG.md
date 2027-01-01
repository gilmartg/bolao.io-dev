# Changelog

Todas as versões publicadas devem ter uma tag `vX.Y.Z` e uma entrada aqui.

## [1.9.1-dev] - 2027-01-01

### Corrigido

- `database.rules.json`: removido `numChildren()` (não existe na linguagem de regras do Realtime Database e fazia o emulador/console rejeitar o arquivo inteiro). O limite de 1..20 jogos continua com `hasChildren()`, `jogos.0` string e ausência de `jogos.20`.
- Banner `#avisoDesenv` estava dentro do `<style>` no `<head>` (HTML inválido) e nunca aparecia; movido para o início do `<body>`. Agora o aviso de desenvolvimento/emulador aparece de fato.

### Adicionado

- `tests/rules.mjs` e `npm run test:rules`: 8 casos de regras rodando no Firebase Emulator Suite (leitura pública, cadastro pendente válido/inválido, 21 jogos, nome longo, consulta por código, multi-bolão, admin com UID configurado).
- `tests/emulator-e2e.mjs` e `npm run test:emulator`: app com `?emulator=1` no Playwright, cadastro público real no emulador, login admin no Auth emulador e painel lendo o participante.
- README com pré-requisito real de Java (firebase-tools 16 pede Java 25+) e comandos dos testes de emulador.

## [1.9.0-dev] - 2027-01-01

### Adicionado

- Modo **emulador local** para desenvolvimento: `?emulator=1` em `localhost`/`127.0.0.1` conecta o app ao Firebase Emulator Suite (Auth `:9099`, Database `:9000`) em vez do Firebase real. Bloqueado fora de `localhost`, com `?demo` ou quando `AMBIENTE` não for `dev` (`usarEmulador`, com teste unitário).
- Bloco `emulators` no `firebase.json` (auth 9099, database 9000, UI 4000, `singleProjectMode`).
- Suporte opcional a **App Check** (reCAPTCHA v3): liga somente quando `CONFIG.appCheckSiteKey` estiver preenchido; vazio mantém desligado. Não roda em `?demo` nem no emulador.
- Campo armadilha (honeypot) escondido no formulário público: cadastros preenchidos por bots são ignorados silenciosamente (`APP.publico.bot`).
- Teste e2e do honeypot no cadastro público.

### Alterado

- Banner e título da página indicam `EMULADOR LOCAL` / `[DEV-EMULADOR]` quando o modo emulador está ativo.
- README documenta o emulador local, o App Check e o que ainda depende do Firebase Console.

### Atenção

- O App Check só passa a valer de verdade depois de ativar o provedor reCAPTCHA v3 no Firebase Console e preencher `CONFIG.appCheckSiteKey`.
- O modo emulador exige `firebase-tools` e Java 11+ instalados na máquina; nenhuma regra do Firebase foi publicada ou alterada neste repositório.

## [1.8.0-dev] - 2027-01-01

### Adicionado

- Automações com execução real na área Inteligência: botão **Executar** em cada automação ativa e exibição do último resultado.
- Automação `gerarLembrete`: copia mensagem de cobrança (texto puro) com os participantes pendentes e o total em aberto.
- Automação `exportarPendentes`: baixa CSV (`Pendentes_Bolao.csv`) com os participantes com pagamento pendente.
- Automação `notificarNtfy`: envia resumo do caixa para o tópico ntfy configurado (só aparece quando há tópico; falha não quebra o painel).
- Histórico de automações persistido em `localStorage` por bolão (`automacao_historico_<BID>`), com os 5 últimos resultados exibidos na tela.
- Novos indicadores na Visão Geral: quitados/devendo, taxa de quitação, ticket médio por participante, previsão de prêmio e resumo do caixa (entradas/saídas).
- Funções puras novas (com teste unitário): `csvEscape`, `indicadoresBolao`, `resumoCaixa`, `lembreteDevedores`, `csvPendentes`.

### Alterado

- `APP.utils.csvEscape` passa a usar a versão pura do bloco `PURE`.
- Teste e2e executa a automação de devedores, o lembrete e o CSV de pendentes.

## [1.7.0-dev] - 2027-01-01

### Adicionado

- Alertas acionáveis na área Inteligência: o botão do alerta abre a aba **Pessoas** já filtrada (`devendo`, `duplicados` ou `semjogos`).
- Histórico de automações separado por bolão (`automacao_historico_<BID>`).

### Alterado

- Removida a definição duplicada inicial de `window.APP`; fica apenas a definição oficial no fim do módulo.
- Removida a `renderizarInteligencia` duplicada; os alertas são calculados uma única vez por renderização.
- Removidas funções não utilizadas (`exibirAlertasSistema`, `renderizarAlertas`, `renderizarAutomacoes`).
- Nomes e categorias de automações e alertas passam por `APP.utils.esc` antes de entrar no HTML.
- Teste e2e cobre o atalho do alerta financeiro para a aba Pessoas com filtro `devendo`.

## [1.6.0-dev] - 2027-01-01

### Adicionado

- Aba **🧠 Inteligência** no painel admin: visão geral financeira, alertas do sistema e lista de automações verificadas.
- Motor de automações (`obterAutomacoes`, `executarAutomacao`, `registrarResultadoAutomacao`) e de alertas (`verificarAlertas`, `exibirAlertasSistema`).
- `CONFIG.ntfyTopic` para notificações opcionais de novos cadastros (vazio = desabilitado).
- Banner "AMBIENTE DE DESENVOLVIMENTO" e isolamento do modo `?demo=1` via `resolverBid`.
- Teste e2e da área Inteligência em `?demo=1`.

### Corrigido

- `Uncaught SyntaxError: missing ) after argument list` em `csvEscape`, que impedia `window.APP` de ser definido e causava `ReferenceError: APP is not defined` no login.
- Referência circular `APP.utils.pixCodigo` dentro da definição de `window.APP`.
- `ReferenceError: brl is not defined` em `verificarAlertas`.
- Leitura dos dados no modo demo voltou a usar `onValue` (corrige multi-bolão e atualização em tempo real no demo).
- `#tab-intel` estava aninhada dentro de `#tab-fin`; movida para fora, permitindo exibir a aba Inteligência.
- Descrições de alertas escapadas com `APP.utils.esc` antes de entrar em `innerHTML`.
- Texto do alerta financeiro não duplica mais o prefixo `R$`.

### Atenção

- `AMBIENTE` permanece `'dev'`; produção `gilmartg/bolao.io` não foi alterada.

## [1.5.3-dev] - 2026-12-09

### Atenção

- Ao levar mudanças à produção, `AMBIENTE` deve ser `'prod'`. Manter `AMBIENTE = 'dev'` em ambiente de produção causará bloqueio de funcionalidades.

### Alterado

- Na revisão do cadastro, **Confirmar e gerar PIX** passa a ser o botão principal, com a quantidade de pessoas e o total no rótulo; **Cadastrar outra pessoa** vira o botão secundário abaixo.
- O rótulo mostra **Confirmar cadastro** (e **Ver pagamento** na barra do lote) quando não há PIX disponível para o total, por exemplo lote com mais de uma pessoa sem chave Pix configurada.
- O total previsto considera os centavos de identificação já atribuídos ao lote.
- Constante `AMBIENTE = 'dev'` e função pura `resolverBid(param, ambiente, demo)`: em dev não-demo, padrão é bolão `dev` e `?b=principal` vira `dev`.
- `trocarBolao('principal')` ignorado em dev; seletor do admin não lista o principal em dev.
- Faixa laranja fixa "AMBIENTE DE DESENVOLVIMENTO" (fora do demo) e prefixo `[DEV]` no `document.title`.
- `CONFIG.versao = "1.5.3-dev"`; testes aceitam `/^1\.5\.\d+(-dev)?$/` em vez de `'1.5.2'`.

## [1.5.3-dev] - 2026-12-09

### Atenção

- Ao levar mudanças à produção, `AMBIENTE` deve ser `'prod'`. Manter `AMBIENTE = 'dev'` em ambiente de produção causará bloqueio de funcionalidades.

### Alterado

- Na revisão do cadastro, **Confirmar e gerar PIX** passa a ser o botão principal, com a quantidade de pessoas e o total no rótulo; **Cadastrar outra pessoa** vira o botão secundário abaixo.
- O rótulo mostra **Confirmar cadastro** (e **Ver pagamento** na barra do lote) quando não há PIX disponível para o total, por exemplo lote com mais de uma pessoa sem chave Pix configurada.
- O total previsto considera os centavos de identificação já atribuídos ao lote.
- Constante `AMBIENTE = 'dev'` e função pura `resolverBid(param, ambiente, demo)`: em dev não-demo, padrão é bolão `dev` e `?b=principal` vira `dev`.
- `trocarBolao('principal')` ignorado em dev; seletor do admin não lista o principal em dev.
- Faixa laranja fixa "AMBIENTE DE DESENVOLVIMENTO" (fora do demo) e prefixo `[DEV]` no `document.title`.
- `CONFIG.versao = "1.5.3-dev"`; testes aceitam `/^1\.5\.\d+(-dev)?$/` em vez de `'1.5.2'`.

### Propostas (regras do Firebase)

As seguintes regras foram propostas no problema #6, para testar no simulador do Firebase Console:

- **Criação pública de `participantes` e `consulta`**: bloquear campos não previstos (`$other: false`), limitar o tamanho de cada jogo (cada item de `jogos` string de até ~40 caracteres) e validar `codigo`, `lote` e `loteCent`;
- **Em `boloes/$b`**: só aceitar criação pública se `boloes/$b/config` já existir;
- Documentação: testar no simulador do Firebase Console (`https://console.firebase.google.com/`) na seção "Rules" - simular cadastros públicos e verificar se as restrições são aplicadas; **não** publicar regras antes de testado.

## [1.5.2] - 2026-12-09

### Alterado

- Na revisão do cadastro, **Confirmar e gerar PIX** passa a ser o botão principal, com a quantidade de pessoas e o total no rótulo; **Cadastrar outra pessoa** vira o botão secundário abaixo.
- O rótulo mostra **Confirmar cadastro** (e **Ver pagamento** na barra do lote) quando não há PIX disponível para o total, por exemplo lote com mais de uma pessoa sem chave Pix configurada.
- O total previsto considera os centavos de identificação já atribuídos ao lote.

## [1.5.1] - 2026-12-09

### Alterado

- **Consulta pública recolhida:** o bloco “Consultar meu cadastro” agora abre ao clicar e abre automaticamente quando o link tem `?c=CODIGO`.
- Removido o botão **Compartilhar este bolão**; o organizador continua com **Copiar link público** no admin.
- Quando há grupo configurado, a consulta mostra o link **Peça no grupo** para o participante pedir o código ao organizador.

## [1.5.0] - 2026-12-09

### Adicionado

- **Códigos para enviar (admin):** lista os participantes com o código de consulta, com busca, “Copiar código”, “Copiar mensagem” e link direto para o WhatsApp. Serve para distribuir o código a quem já participava antes da consulta existir.
- Exportação CSV passa a incluir a coluna **Código**.
- Aviso na consulta pública: quem ainda não tem código deve pedir ao organizador.

### Corrigido

- **Sincronizar consulta** agora gera código novo para cadastro com código ausente, inválido ou duplicado (o primeiro cadastro mantém o código); a gravação continua atômica (se falhar, nenhum código fica pela metade).
- A busca de **Códigos para enviar** aceita nome ou código.
- Sincronizações simultâneas são bloqueadas, evitando códigos órfãos no nó `consulta`.

### Testes

- Estrutura inicial em `tests/`: unitários das funções puras (incluindo rateio, conciliação e códigos) e um e2e Playwright em modo demo para o fluxo de cadastro antigo.

## [1.4.0] - 2026-12-09

### Adicionado

- **Rateio por faixa:** o prêmio de cada faixa (Sena/Quina/Quadra) é dividido entre os jogos vencedores, em centavos (sem perder nem criar dinheiro). Considera só quem quitou (opção para incluir os demais), mostra faixa sem ganhador, sobra de arredondamento e quanto cada pessoa recebe. O modo igualitário continua disponível, agora só entre quitados.
- Ranking de acertos (top 10) na conferência; resumo do WhatsApp inclui o rateio.
- Busca do resultado oficial da Mega-Sena (API pública da comunidade; se falhar, digite manualmente).
- **Publicar resultado** na página do bolão (nó `resultado`, leitura pública, escrita admin), com "Despublicar".
- **Conciliação de PIX:** centavos de identificação por lote (opcional, exige chave Pix), lista de lotes aguardando pagamento com o valor exato esperado, e conciliação colando o extrato (casa valor com lote e quita o lote com um clique).
- **Código de consulta** (6 caracteres) por participante: "Consultar meu cadastro" mostra status do pagamento, jogos e acertos; link `?c=CODIGO`; status do pagamento ao vivo na tela do PIX. Nó `consulta/<codigo>` (leitura pública por código, criação pública restrita, alteração só admin).
- "Completar todos os jogos" (surpresinha) e "Compartilhar este bolão".
- Botão "Sincronizar consulta" (gera códigos para cadastros antigos e publica a consulta).
- **Modo demo local:** `index.html?demo=1` usa um Firebase falso (`demo-firebase.js`) com dados de exemplo; nada vai ao Firebase real.
- Backup passa a incluir `consulta` e `resultado`.

### Corrigido

- Logout também limpa `bolao_loteinfo_*` (identificação/centavos do lote), além de `bolao_lote_*` e do progresso.

### Atenção

- As regras do Firebase mudaram (`consulta` e `resultado`). **Publique `database.rules.json` antes de usar em produção**; sem isso o cadastro continua funcionando, mas a consulta pública e a publicação do resultado falham.
- `index.html` agora carrega o Firebase com `import()` dinâmico (necessário para o modo demo). `demo-firebase.js` não é publicado pelo workflow, de propósito.

## [1.3.0] - 2026-12-06

### Adicionado

- Modo lote: acumula vários participantes (`LOTE`, `sessionStorage bolao_lote_<BID>`) e gera um PIX único com o total (`LOTE.length × valorCota`), com barra de resumo no início, botão "Gerar PIX" na revisão e lista de participantes no PIX.
- QR Code do PIX gerado no navegador para qualquer valor (`qrcode-generator` via CDN), substituindo a imagem estática quando há código.
- `confirmarParticipante`: salva o participante no Firebase e volta ao formulário para o próximo.
- `mostrarPix`, `gerarPixLote`, `limparLote`, `atualizarBarraLote`, `salvarParticipante`, `notificar` (extraídos do fluxo antigo).
- `pixCodigo(valor)` aceita valor dinâmico; `copiarPix` copia o valor atual do PIX.

### Corrigido

- Botão "Salvando no servidor..." ficava travado no segundo participante (estado do botão não era restaurado).

## [1.2.1] - 2026-12-06

### Adicionado

- Botão "Cadastrar novo participante" na tela de PIX: com confirmação, limpa nome, jogos e progresso salvo (`sessionStorage`) e volta ao formulário inicial.

## [1.2.0] - 2026-12-06

### Adicionado

- Notificação push via ntfy.sh ao cadastrar jogos novos (`gerarPix`): título, prioridade, emoji, clique abre o site e corpo com nome do jogador, quantidade de jogos e valor da cota. Falha da notificação nunca interrompe o cadastro/PIX.

## [1.1.0] - Unreleased

### Adicionado

- Base `C:\chrome\autoloto-4.6\index.html` (autoloto-4.6) como nova versão candidata; produção `v1.0.0` permanece intacta na `dev-update`.
- Multi-bolão `bolao` + `boloes/<id>`, `BID`, `CFG`, link `?b=<id>`, `novoBolao`, `trocarBolao`, `copiarLink`.
- `bolao/config` e `boloes/<id>/config`; `padraoDe`, `normalizarConfig`.
- Pix dinâmico `montarPix` CRC16 + `pixChave/pixNome/pixCidade`, `cPix...`, `pixCodigo`, `pixPagar/pixSem`.
- Admin: `ADMIN_UID`, formulário `type=password`, `loginSubmit`, expiração por inatividade, `data-acao`, `data-pid`, `data-tab`, `data-id`, `renderizarRegistro`, `registroCarregado`, `alterado`, `migrarFinanceiro`, `bolaoAdmin/seguro`, `bolaoAdmin/registros`.
- `CFG.jogos/dezenas/max/valorCota`, `salvarConfig`, `cNome/cSub/cCota/cJogos/cDezenas/cMax/cDesc/cGrupo`, `nDez`, `maxlength`.
- Conferência/rateio mais robustos; `csvEscape` + injeção; `relatorioWhats`; `exportarExcel`; `exportarAutoLoto`; `registrar`; `voltarPendente`; `conta`; `alterados`; `repetidos`.
- Filtros `todos/devendo/quitados/duplicados/semjogos`, `duplicados`, `normNome`, `chaveJogos`, `chaveJogo`, paginação `LIM`, `botaoMais`, `ABERTOS`, `maisItens`, `toggle`, `verDuplicados`, `contagemPart`.
- Backup com `registro`, `config`, auto-backup, `CONFIRMAR`, `reader.onerror`, reset input.
- `CONFIG.versao=1.1.0`, `versaoApp`, `versaoAdmin`.
- Regras Firebase `boloes`, `boloes/$b`, `registros`, `seguro`, `numChildren`, etc. (**não publicadas automaticamente**).
- `URL.revokeObjectURL`, `clipboard.catch`, `Invalid Date`.

### Corrigido

- `isAdmin` não é só `!!user`; exige `user.uid===ADMIN_UID`.
- Removidos `senhaAdminHash` residual e `hashSenha` não usados.
- `prompt("Senha:")` substituído por `<input type="password">`.
- `onclick`/`ontoggle` inline com `p.id` substituídos por event delegation; `esc(g.id)`, `esc(g.id)`, `esc(n)`, `data-id`, `data-pid`, `data-tab`.
- `jogoValido`/`validarJogoCompleto` estritos: só números, `1..max`, `CFG.dezenas`, sem repetição; `numCanonico`; `canonicalJogo`; `chaveJogo` canônico.
- `conferir` valida sorteio completo, sem repetição, `1..max`, escapa `n`, canonicaliza `nums`; `nums` `esc`.
- `pago` normalizado em `quitar/estornar/excluir`; `p.pago===0` removido; `pagoAtual`; `falta`.
- `custoJogos` `Number`; `custo.toFixed` seguro; `renderizar` `Number(p.pago)||0`.
- `participantes/caixa/registro` `objetoPlano`; `jogos` `Array.isArray`; `CFG` `normalizarConfig`.
- `importarBackup` não apaga `config`; preserva `configAtual`; `hasOwnProperty('registro')`; valida `participantes/caixa`; `await` backup; `set` known keys; `registro`; `custoJogos`.
- `exportarBackup` async + `get`, `registroCarregado`, `caminho/regPath`, `config`, `registro`, `revoke`.
- `exportarExcel` `objetoPlano`, `Array.isArray`, `Invalid Date`, `revoke`; `exportarAutoLoto` `revoke`.
- `renderizar` `canonicalJogo`, `esc`, event listeners; `renderizarRegistro` `esc`.
- `relatorioWhats` `canonicalJogo`.
- `nome` `maxlength=80` público e admin; `nome` `trim`.
- `migrarFinanceiro` `isAdmin` + UID.
- `ouvirConfig` `normalizarConfig`; `CFG` `https`; Pix; `nome`; `num`.
- `trocarBolao` reset; `pararAdmin`; `pararDados/pararRegistro/pararBoloes/pararConfig`; `onAuthStateChanged` `isAdmin`.
- `logout` `pararAdmin`.
- `restaurarProgressoAdmin` `data-tab` + whitelist; `sessionStorage`.
- `csvEscape`, `esc`, `https`, `BID`.
- `caixa` `objetoPlano`, `new Date||0`, `esc`.

### Segurança

- `ADMIN_UID` + `isAdmin` no cliente; `migrarFinanceiro`; login `type=password`; `signOut` non-admin.
- XSS em `p.id`, `g.id`, `n`, `p.tab`, inline `onclick/ontoggle`; `APP.utils.esc`.
- Regras propostas: admin por UID; `config` público só leitura; participante só cria `pago=0/status=pendente`; `nome<=80`; `jogos 1..20`; `boloes`; `bolaoAdmin`.
- Ainda precisa publicar/testar regras, App Check, anti-spam; `CONFIG.pixCopiaCola` hardcoded.

## [1.0.0] - 2026-12-05

### Adicionado

- Consolidação da versão que estava em produção (`dev-update`) na `master`.
- Exportação para AutoLoto, registro de comprovante e relatório para o grupo do WhatsApp.
- Aviso de jogos coincidentes entre participantes.
- Deploy do GitHub Pages por tag (`v*`) via GitHub Actions, com deploy manual de uma tag para rollback.
- Regras do Firebase versionadas em `database.rules.json`.
- Versão visível no rodapé e no painel admin.

### Corrigido

- A leitura do banco agora acontece somente após o login do admin; visitantes não baixam mais a lista de participantes.
- A restauração de backup não apaga mais o nó `config` quando o arquivo não o contém.
- O backup agora inclui o `config`.
- IDs de participantes são escapados e os botões do painel não usam mais `onclick` inline com dados dinâmicos.
- Valores de pagamento são normalizados; registros malformados não quebram mais o painel nem a exportação CSV.
- Campo de nome limitado a 80 caracteres, alinhado às regras do Firebase.
- Removido `senhaAdminHash`, que não era utilizado.

### Segurança

- As regras propostas restringem a leitura de participantes/caixa/custo ao admin e permitem apenas a criação pública de um participante pendente.
- As regras ainda precisam ser publicadas no Firebase e testadas; veja o README.
