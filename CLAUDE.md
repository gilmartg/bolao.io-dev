# Bolão Família Torquato - Development Copy

## Regras de Ouro (não negociáveis)

1. **Nunca tocar na produção.** Não escreva em `gilmartg/bolao.io`, não rode nada contra o Firebase real, não publique regras, não faça deploy. Teste com `?demo=1`.
2. **Dinheiro em centavos inteiros.** Use `centsDe`, `brlCents` e `calcularRateio`. Nunca some nem divida valores em ponto flutuante. Distribuído + arredondamento + sem ganhador = prêmio.
3. **Todo texto vindo do banco ou do usuário passa por `APP.utils.esc`** antes de entrar em `innerHTML`. Sem `onclick` inline com dados dinâmicos.
4. **A segurança real está nas regras do Firebase**, não no cliente. O público só pode criar cadastro pendente com `pago = 0`. Mudança de regra é **proposta no PR e testada no simulador de regras do Firebase**; eu publico.
5. **Nada de dados pessoais em commits** (backups, nomes reais). Não suba arquivos `backups/` nem `*.local.json`.
6. **Não renomeie nós do banco nem mude formatos existentes** sem migração e backup. O bolão principal em `bolao` precisa continuar funcionando.
7. **Falhas de recursos secundários não podem quebrar o cadastro** (ntfy, consulta pública, QR Code, busca do resultado oficial): capture o erro e siga.
8. O **mesmo Firebase** é usado por produção e desenvolvimento. Regras publicadas valem para os dois. Por isso a trava do patch 1 é a primeira tarefa.

## Mapas do Código

### Arquivos Principais

```
index.html            App inteiro. HTML + CSS + JS em módulo ES, sem build.
demo-firebase.js      Firebase falso do modo demo.
database.rules.json   Regras do Firebase (quem publica sou eu).
tests/                unit.mjs e stress.mjs (funções puras), e2e.js e exploratorio.js (Playwright em ?demo=1).
CHANGELOG.md          Uma entrada por versão. Obrigatório.
README.md             Operação e deploy.
```

### Mapa do `index.html`

- Bloco `/* PURE:BEGIN */ … /* PURE:END */`: **funções puras**, testadas em Node (`gerarCodigo`, `centsDe`, `brlCents`, `consultaDe`, `calcularRateio`, `extrairValores`, `agruparLotes`, `conciliarLotes`, `codigoValido`, `codigoUnico`, `linkConsulta`, `mensagemCodigo`, `codigosDeParticipantes`, `resolverBid` quando o patch 1 for aplicado). **Lógica de cálculo nova vai aqui e ganha teste.**
- `APP.publico` (cadastro, lote, PIX, consulta, resultado) e `APP.admin` (quitar, conferir, ratear, conciliar, publicar resultado, sincronizar consulta, backup).
- `CFG` é a configuração do bolão (vem de `<base>/config`, passa por `normalizarConfig`); `estado` guarda participantes, caixa e custo (só admin).

### Modelo de Dados (`<base>` = `bolao` ou `boloes/<id>`)

```
<base>/config                 leitura pública, escrita admin
<base>/participantes/<id>     admin lê; público só CRIA (pago = 0, status = 'pendente')
                              campos: nome, jogos[], pago, status, data, codigo, lote, loteCent
<base>/consulta/<codigo>      leitura pública POR CÓDIGO; público só cria; admin atualiza
<base>/resultado              leitura pública; escrita admin
<base>/caixa, <base>/custoJogos   só admin
bolaoAdmin/*              só admin
```

### Invariante

`consulta/<codigo>` tem que acompanhar `participantes/<id>`. Toda operação do admin que mudar pagamento ou remover participante (`quitar`, `estornar`, `excluir`, `quitarLote`, `sincronizarConsulta`, importação de backup) atualiza a consulta também.

## Como Rodar os Testes

```bash
cd tests && npm install
npm run test:unit            # funções puras
npm run test:stress          # volume e propriedades
npm run test:e2e             # Playwright em ?demo=1 (precisa de Chromium)
```

- O e2e sobe `server.mjs` na porta 8765 e abre `?demo=1`; não toca no Firebase real.
- O `index.html` carrega a biblioteca de QR Code de `cdn.jsdelivr.net`. Se o seu ambiente não alcançar essa CDN, os testes de navegador falham por isso e não por culpa do código: sirva uma cópia local da biblioteca ou intercepte a requisição.
- Toda função nova no bloco PURE ganha teste em `tests/unit.mjs`. Todo fluxo novo de tela ganha um passo no e2e.
- O demo não simula as regras do Firebase: diga isso no PR quando mexer em regra.

## Como Trabalhar

1. Leia o código antes de mexer. Se o pedido envolver dinheiro, regras ou dados, descreva plano e riscos no PR.
2. Branch curta, commits claros, PR contra a `master` do `bolao.io-dev`.
3. Preserve o estilo existente: JS sem build e sem frameworks, textos em português do Brasil.
4. Atualize `CONFIG.versao` (SemVer com sufixo `-dev` neste repositório) e o `CHANGELOG.md` (Adicionado, Corrigido, Segurança, Atenção).
5. Ao terminar cada PR, escreva em português, de forma direta: o que mudou, o que foi testado (e como) e **o que ainda depende de mim** (publicar regras, preencher configuração, merge).
6. Se algo estiver ambíguo ou arriscado, **pare e pergunte** em vez de assumir.

## Deploy no Cloudflare Pages

- Script: `scripts/build-site.mjs` (Node, sem dependências) que cria a pasta `_site/` copiando só `index.html`, `QRCODE_Mercado Pago.jpg` e `demo-firebase.js`.
- Configuração: projeto ligado ao repositório `gilmartg/bolao.io-dev`, branch de produção = `master`, Build command = `node scripts/build-site.mjs`, Build output directory = `_site`.
- Headers: `_site/_headers` com `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- Prefira integração Git do Cloudflare (build a cada push, sem segredos no repositório). Só use GitHub Actions com `wrangler pages deploy _site` se a integração Git não for possível.

## Branches

- **Produção (NÃO MEXER):** `gilmartg/bolao.io`. O GitHub Pages publica a branch `master` direto.
- **Desenvolvimento:** `gilmartg/bolao.io-dev`. Clone da produção. A `master` começou idêntica à produção (commit `70a0aa9`, v1.5.2).
- Sempre parta da `master` e, se tiver permissão, troque a branch padrão para `master`.
- Nunca faça push direto na `master`: crie branch (`feat/...`, `fix/...`, `chore/...`) e abra PR contra a `master` do `bolao.io-dev`.