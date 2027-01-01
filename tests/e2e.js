import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';

test('cadastro antigo ganha código e admin copia a mensagem', async ({ page, context }) => {
  mkdirSync('out', { recursive: true });
  const erros = [];
  page.on('console', (msg) => { if (msg.type() === 'error') erros.push(msg.text()); });
  page.on('dialog', (d) => d.accept());

  await page.goto('/index.html?demo=reset');
  await expect(page.locator('#versaoApp')).toHaveText('1.9.0-dev');

  // Simula um cadastro antigo: remove o código do João e a consulta dele.
  await page.evaluate(() => {
    const KEY = 'bolao_demo_db_v1';
    const t = JSON.parse(localStorage.getItem(KEY) || '{}');
    delete t.bolao.participantes.pJoao.codigo;
    delete t.bolao.consulta.JOA234;
    localStorage.setItem(KEY, JSON.stringify(t));
  });
  await page.goto('/index.html?demo=1');
  await expect(page.locator('#versaoApp')).toHaveText('1.9.0-dev');

  await page.locator('#publicFooter').getByText('Área do Administrador').click();
  await page.fill('#adminEmail', 'demo@teste.com');
  await page.fill('#adminSenha', 'x');
  await page.click('#adminLogin button[type="submit"]');
  await expect(page.locator('#adminArea')).toBeVisible();
  await expect(page.locator('#kPart')).toHaveText('4');

  await page.click('.tabbar button[data-tab="fin"]');
  await page.getByRole('button', { name: 'Sincronizar consulta' }).click();
  await expect(page.locator('#codigosAdmin')).toContainText('4 de 4 cadastro(s) com código');

  const joao = page.locator('#codigosAdmin .item', { hasText: 'João Lima' });
  await expect(joao).toBeVisible();
  const badge = joao.locator('.badge');
  await expect(badge).toHaveText(/^[A-Z0-9]{6}$/);
  const codigo = (await badge.textContent()).trim();
  expect(codigo).not.toBe('JOA234');

  const wa = await joao.locator('a[href^="https://wa.me/"]').getAttribute('href');
  expect(wa).toBeTruthy();
  const texto = decodeURIComponent(wa);
  expect(texto).toContain(codigo);
  expect(texto).toContain('João Lima');

  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await joao.getByRole('button', { name: 'Copiar mensagem' }).click();
  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado).toContain(codigo);
  expect(copiado).toContain('João Lima');

  await expect(page.locator('#cardConsulta')).toContainText('Ainda não tem seu código?');

  await page.screenshot({ path: 'out/codigos-legado.png', fullPage: true });

  // O código gerado precisa funcionar no link que o admin envia (?c=CODIGO).
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.locator('#adminArea')).toBeHidden();
  await page.goto(`/index.html?demo=1&c=${codigo}`);
  await expect(page.locator('#consSaida')).toContainText('João Lima');
  await expect(page.locator('#consSaida')).toContainText('Jogo 1');
  await expect(page.locator('#consSaida')).toBeVisible();
  await page.screenshot({ path: 'out/consulta-legado.png', fullPage: true });

  expect(erros).toEqual([]);
});

test('cadastro publico ignora bot que preenche o campo armadilha', async ({ page }) => {
  const erros = [];
  page.on('console', (msg) => { if (msg.type() === 'error') erros.push(msg.text()); });
  page.on('pageerror', (err) => erros.push(String(err)));
  page.on('dialog', (d) => d.accept());

  await page.goto('/index.html?demo=reset');
  await expect(page.locator('#versaoApp')).toHaveText('1.9.0-dev');
  // O campo armadilha fica fora da tela para pessoas, mas bots costumam preenchê-lo.
  await page.locator('#pubNome').fill('Robo Teste');
  await page.evaluate(() => { document.getElementById('pubSite').value = 'http://spam.example'; });
  await page.getByRole('button', { name: 'Cadastrar Jogos' }).click();
  await expect(page.locator('#areaJogos')).toBeHidden();
  const parts = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('bolao_demo_db_v1')).bolao.participantes).length);
  expect(parts).toBe(4);

  // Sem preencher a armadilha, o fluxo normal abre os jogos.
  await page.locator('#pubNome').fill('Pessoa Normal');
  await page.getByRole('button', { name: 'Cadastrar Jogos' }).click();
  await expect(page.locator('#areaJogos')).toBeVisible();

  expect(erros).toEqual([]);
});

test('area Inteligencia carrega visao geral, alertas e automacoes sem erros', async ({ page, context }) => {
  const erros = [];
  page.on('console', (msg) => { if (msg.type() === 'error') erros.push(msg.text()); });
  page.on('pageerror', (err) => erros.push(String(err)));
  page.on('dialog', (d) => d.accept());
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await page.goto('/index.html?demo=reset');
  await expect(page.locator('#versaoApp')).toHaveText('1.9.0-dev');

  await page.locator('#publicFooter').getByText('Área do Administrador').click();
  await page.fill('#adminEmail', 'demo@teste.com');
  await page.fill('#adminSenha', 'x');
  await page.click('#adminLogin button[type="submit"]');
  await expect(page.locator('#adminArea')).toBeVisible();

  await page.click('.tabbar button[data-tab="intel"]');
  await expect(page.locator('#tab-intel')).toBeVisible();
  await expect(page.locator('#intelConteudo')).toContainText('Visão Geral');
  await expect(page.locator('#intelConteudo')).toContainText('Participantes: 4');
  await expect(page.locator('#intelConteudo')).toContainText('Taxa de quitação: 25%');
  await expect(page.locator('#intelConteudo')).toContainText('Ticket médio por participante: R$ 5,00');
  await expect(page.locator('#intelConteudo')).toContainText('Previsão de prêmio: R$ 80,00');
  await expect(page.locator('#intelConteudo')).toContainText('Caixa: entradas R$ 20,00 · saídas R$ 0,00');
  await expect(page.locator('#intelConteudo')).toContainText('Alertas');
  await expect(page.locator('#intelConteudo')).toContainText('Automações');

  // Automação "verificarDevedores": Executar mostra o resultado e registra histórico.
  const btnDevedores = page.locator('#intelConteudo button[data-auto-nome="verificarDevedores"]');
  await btnDevedores.click();
  await expect(page.locator('#autoResultado')).toContainText('3 participantes com valores em aberto');
  await expect(page.locator('#autoHistorico')).toContainText('verificarDevedores');

  // Automação "gerarLembrete": copia a mensagem de cobrança.
  await page.locator('#intelConteudo button[data-auto-nome="gerarLembrete"]').click();
  await expect(page.locator('#autoResultado')).toContainText('Lembrete copiado');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('Total em aberto: R$ 60,00');
  const lembrete = await page.evaluate(() => navigator.clipboard.readText());
  expect(lembrete).toContain('Carlos Dias');

  // Automação "exportarPendentes": baixa o CSV com os 3 pendentes.
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#intelConteudo button[data-auto-nome="exportarPendentes"]').click(),
  ]);
  expect(download.suggestedFilename()).toBe('Pendentes_Bolao.csv');
  await expect(page.locator('#autoResultado')).toContainText('CSV gerado com 3 pendente(s)');

  // Histórico persistido em localStorage por bolão.
  const hist = await page.evaluate(() => localStorage.getItem('automacao_historico_principal'));
  expect(hist).toContain('exportarPendentes');

  // Alerta acionável: "Ver devedores" leva para Pessoas já filtrado.
  await page.locator('#intelConteudo').getByRole('button', { name: 'Ver devedores' }).click();
  await expect(page.locator('#tab-part')).toBeVisible();
  await expect(page.locator('#filtro')).toHaveValue('devendo');
  await expect(page.locator('#listaPart')).toContainText('Carlos Dias');
  await expect(page.locator('#listaPart')).not.toContainText('Ana Souza');

  expect(erros).toEqual([]);
});
