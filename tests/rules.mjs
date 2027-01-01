// Testa database.rules.json contra o Firebase Emulator Suite (Auth :9099, Database :9000).
// Rode a partir da raiz do repositório:
//   npm run test:rules
// Ou manualmente:
//   firebase emulators:exec --project bolao-2a310 --only auth,database "node tests/rules.mjs"
// Não toca no Firebase real e não publica regras.
import assert from 'node:assert/strict';

const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
const DB = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '127.0.0.1:9000';
const NS = process.env.FIREBASE_DATABASE_NAMESPACE || 'bolao-2a310-default-rtdb';
const PROJECT = process.env.GCLOUD_PROJECT || 'bolao-2a310';
const ADMIN_UID = 'rGJbVzuhLnYfuEgdToE1UYOFHpo1';

const db = (method, path, body, token) => {
  const auth = token ? `&auth=${encodeURIComponent(token)}` : '';
  return fetch(`http://${DB}${path}?ns=${NS}${auth}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
};

const valido = (extra = {}) => ({
  nome: 'Teste', jogos: ['01 - 02 - 03 - 04 - 05 - 06'], pago: 0, status: 'pendente',
  data: new Date().toISOString(), codigo: 'ABC234', lote: 'L1', loteCent: 0, ...extra,
});

const casos = [];
const caso = (nome, fn) => casos.push({ nome, fn });

caso('público não lê participantes, caixa, bolaoAdmin nem bolões', async () => {
  assert.equal((await db('GET', '/bolao.json')).status, 401);
  assert.equal((await db('GET', '/bolao/participantes.json')).status, 401);
  assert.equal((await db('GET', '/bolao/caixa.json')).status, 401);
  assert.equal((await db('GET', '/bolaoAdmin/registro.json')).status, 401);
  assert.equal((await db('GET', '/boloes/sala1/participantes.json')).status, 401);
});

caso('público lê config, consulta por código e resultado', async () => {
  assert.equal((await db('GET', '/bolao/config.json')).status, 200);
  assert.equal((await db('GET', '/bolao/consulta/ABC234.json')).status, 200);
  assert.equal((await db('GET', '/bolao/resultado.json')).status, 200);
  assert.equal((await db('GET', '/boloes/sala1/config.json')).status, 200);
});

caso('público cria cadastro pendente válido no bolão principal e em multi-bolão', async () => {
  assert.equal((await db('PUT', '/bolao/participantes/p1.json', valido())).status, 200);
  assert.equal((await db('PUT', '/boloes/sala1/participantes/p1.json', valido())).status, 200);
});

caso('público não cria cadastro pago, com nome longo, sem jogos ou com 21 jogos', async () => {
  assert.equal((await db('PUT', '/bolao/participantes/p2.json', valido({ pago: 20, status: 'pago' }))).status, 401);
  assert.equal((await db('PUT', '/bolao/participantes/p3.json', valido({ nome: 'x'.repeat(81) }))).status, 401);
  assert.equal((await db('PUT', '/bolao/participantes/p4.json', valido({ jogos: [] }))).status, 401);
  assert.equal((await db('PUT', '/bolao/participantes/p5.json', valido({ jogos: { 0: 1, 1: 'x' } }))).status, 401);
  const vinteUm = Array.from({ length: 21 }, () => '01 - 02 - 03 - 04 - 05 - 06');
  assert.equal((await db('PUT', '/bolao/participantes/p6.json', valido({ jogos: vinteUm }))).status, 401);
});

caso('público não altera nem apaga participante existente', async () => {
  assert.equal((await db('PUT', '/bolao/participantes/p1.json', valido({ pago: 20 }))).status, 401);
  assert.equal((await db('DELETE', '/bolao/participantes/p1.json')).status, 401);
});

caso('público cria consulta com código de 6 caracteres e não com código inválido', async () => {
  const base = { nome: 'Teste', jogos: valido().jogos, pago: 0, status: 'pendente', data: valido().data };
  assert.equal((await db('PUT', '/bolao/consulta/ABC234.json', base)).status, 200);
  assert.equal((await db('PUT', '/bolao/consulta/abc.json', base)).status, 401);
  assert.equal((await db('PUT', '/bolao/consulta/ABC234.json', { ...base, pago: 20 })).status, 401);
});

caso('público não escreve resultado nem config', async () => {
  assert.equal((await db('PUT', '/bolao/resultado.json', { x: 1 })).status, 401);
  assert.equal((await db('PUT', '/bolao/config.json', { nome: 'X' })).status, 401);
  assert.equal((await db('PUT', '/boloes/sala1/config.json', { nome: 'X' })).status, 401);
});

caso('admin (UID configurado) lê e escreve tudo, inclusive caixa, custo e bolaoAdmin', async () => {
  const authBase = `http://${AUTH}/identitytoolkit.googleapis.com/v1`;
  const adminHeaders = { 'Content-Type': 'application/json', Authorization: 'Bearer owner' };
  const criar = await fetch(`${authBase}/projects/${PROJECT}/accounts:batchCreate?key=fake`, {
    method: 'POST', headers: adminHeaders,
    body: JSON.stringify({ users: [{ localId: ADMIN_UID, email: 'admin@test.local', emailVerified: true }] }),
  });
  assert.equal(criar.status, 200);
  const senha = await fetch(`${authBase}/projects/${PROJECT}/accounts:update?key=fake`, {
    method: 'POST', headers: adminHeaders,
    body: JSON.stringify({ localId: ADMIN_UID, password: 'secret123' }),
  });
  assert.equal(senha.status, 200);
  const login = await fetch(`${authBase}/accounts:signInWithPassword?key=fake`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@test.local', password: 'secret123', returnSecureToken: true }),
  });
  const { idToken } = await login.json();
  assert.ok(idToken, 'login do admin no emulador falhou');
  const payload = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString());
  assert.equal(payload.user_id || payload.uid, ADMIN_UID);

  assert.equal((await db('GET', '/bolao.json', undefined, idToken)).status, 200);
  assert.equal((await db('PUT', '/bolao/config.json', { nome: 'Bolão Teste' }, idToken)).status, 200);
  assert.equal((await db('PUT', '/bolao/participantes/p1.json', valido({ pago: 20, status: 'pago' }), idToken)).status, 200);
  assert.equal((await db('PUT', '/bolao/caixa/c1.json', { tipo: 'entrada', desc: 'Teste', valor: 20, data: new Date().toISOString() }, idToken)).status, 200);
  assert.equal((await db('PUT', '/bolao/custoJogos.json', 12, idToken)).status, 200);
  assert.equal((await db('PUT', '/bolao/resultado.json', { dezenas: '01 02 03 04 05 06' }, idToken)).status, 200);
  assert.equal((await db('PUT', '/bolaoAdmin/registro.json', { ok: true }, idToken)).status, 200);
  assert.equal((await db('GET', '/bolaoAdmin/registro.json', undefined, idToken)).status, 200);
  assert.equal((await db('PUT', '/boloes/sala1/custoJogos.json', 5, idToken)).status, 200);
});

let falhas = 0;
for (const c of casos) {
  try {
    await c.fn();
    console.log('ok  ' + c.nome);
  } catch (e) {
    falhas++;
    console.error('FALHOU  ' + c.nome + '\n  ' + (e && e.message ? e.message : e));
  }
}
console.log(`\n${casos.length - falhas}/${casos.length} casos de regras passaram`);
process.exit(falhas ? 1 : 0);
