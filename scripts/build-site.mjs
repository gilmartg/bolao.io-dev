#!/usr/bin/env node
// Script para criar a pasta _site para o Cloudflare Pages do ambiente de desenvolvimento
// Copia apenas index.html, QRCODE_Mercado Pago.jpg e demo-firebase.js

import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const siteDir = join(root, '_site');

const PUBLIC_FILES = ['index.html', 'QRCODE_Mercado Pago.jpg', 'demo-firebase.js'];

async function main() {
  // Criar pasta _site se não existir
  await mkdir(siteDir, { recursive: true });

  // Copiar arquivos públicos necessários
  for (const file of PUBLIC_FILES) {
    const src = join(root, file);
    try {
      const content = await readFile(src, 'utf8');
      await writeFile(join(siteDir, file), content, 'utf8');
      console.log(`Copiado: ${file}`);
    } catch (e) {
      console.warn(`Aviso: ${file} não encontrado, pulando.`);
    }
  }

  // Limpar arquivos antigos do _site que não deveriam estar lá
  try {
    const entries = await readdir(siteDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && entry.name !== '_headers') {
        const fullPath = join(siteDir, entry.name);
        const isPublic = PUBLIC_FILES.includes(entry.name) || entry.name === '_headers';
        if (!isPublic) {
          await unlink(fullPath);
          console.log(`Removido de _site: ${entry.name}`);
        }
      }
    }
  } catch (e) {
    // pasta pode estar vazia ou recém-criada
  }

  // Criar _headers para Cloudflare Pages (nenindexation)
  const headersPath = join(siteDir, '_headers');
  const headersContent = `/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
*/`;
  await writeFile(headersPath, headersContent, 'utf8');
  console.log('Criado: _site/_headers');

  console.log('\nBuild do _site concluído com sucesso!');
}

main().catch(err => {
  console.error('Erro no build-site:', err);
  process.exit(1);
});