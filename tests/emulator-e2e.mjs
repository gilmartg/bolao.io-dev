// Teste de ponta a ponta do app contra o Firebase Emulator Suite (?emulator=1).
// Rode a partir da raiz do repositório (precisa de firebase-tools e Java 25+):
//   npm run test:emulator
// Cria um admin no Auth emulador, cadastra um participante pela tela pública,
// faz login admin e confere que o painel lê o participante pelo emulador.
// Não toca no Firebase real e não publica regras.
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const AUTH = 'http://127.0.0.1:9099';
const DB = 'http://127.0.0.1:9000';
const PROJECT = 'bolao-2a310';
const NS = 'bolao-2a310-default-rtdb';
const UID = 'rGJbVzuhLnYfuEgdToE1UYOFHpo1';
const adminHeaders = { 'Content-Type': 'application/json', Authorization: 'Bearer owner' };

const criarAdmin = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:batchCreate?key=fake`, {
  method: 'POST', headers: adminHeaders,
  body: JSON.stringify({ users: [{ localId: UID, email: 'admin@test.local', emailVerified: true }] }),
});
assert.equal(criarAdmin.status, 200, 'não criou o admin no Auth emulador');
const senhaAdmin = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update?key=fake`, {
  method: 'POST', headers: adminHeaders,
  body: JSON.stringify({ localId: UID, password: 'secret123' }),
});
assert.equal(senhaAdmin.status, 200, 'não definiu a senha do admin no Auth emulador');

const srv = spawn(process.execPath, ['tests/server.mjs'], { stdio: 'ignore' });
let pronto = false;
for (let i = 0; i < 40 && !pronto; i++) {
  try { await fetch('http://127.0.0.1:8765/index.html'); pronto = true; } catch (e) { await new Promise((r) => setTimeout(r, 250)); }
}
const browser = await chromium.launch();
const erros = [];
try {
  assert.equal((await fetch(`${DB}/bolao.json?ns=${NS}`)).status, 401, 'público não deveria ler /bolao');

  const page = await browser.newPage({ viewport: { width: 430, height: 900 } });
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  page.on('pageerror', (e) => erros.push(String(e)));
  page.on('dialog', (d) => d.accept());

  await page.goto('http://127.0.0.1:8765/index.html?emulator=1');
  await page.waitForFunction(() => window.APP && window.APP.admin && window.APP.admin.login);
  await page.waitForFunction(() => document.title.startsWith('[DEV-EMULADOR]'), null, { timeout: 15000 });
  assert.match(await page.title(), /^\[DEV-EMULADOR\]/);
  assert.match(await page.locator('#avisoDesenv').textContent(), /EMULADOR LOCAL/);

  // Cadastro público real contra o emulador (regras permitem criação pendente).
  await page.fill('#pubNome', 'Fulano Emulador');
  await page.getByRole('button', { name: 'Cadastrar Jogos', exact: true }).click();
  await page.getByRole('button', { name: /Completar todos os jogos/ }).click();
  await page.getByRole('button', { name: 'Confirmar Jogos', exact: true }).click();
  await page.waitForSelector('#btnGerarPix', { state: 'visible' });
  await page.click('#btnGerarPix');
  await page.waitForSelector('#mensagemSucesso', { state: 'visible' });

  // Login admin real no Auth emulador.
  await page.locator('#publicFooter').getByText('Área do Administrador').click();
  await page.waitForSelector('#adminEmail', { state: 'visible' });
  await page.fill('#adminEmail', 'admin@test.local');
  await page.fill('#adminSenha', 'secret123');
  await page.click('#adminLogin button[type="submit"]');
  await page.waitForSelector('#adminArea', { state: 'visible' });
  await page.waitForFunction(() => document.getElementById('kPart').textContent === '1');
  assert.equal(await page.locator('#kPart').textContent(), '1');
  assert.equal(erros.length, 0, erros.join('\n'));
  console.log('ok  emulador: cadastro público + login admin + painel com 1 participante');
} finally {
  await browser.close();
  srv.kill();
}
