#!/usr/bin/env node
'use strict';

// Instala a skill "o-mago-orquestrador" nas pastas de skills de cada provider.
// Sem dependências: requer apenas Node.js 16.7+.

const fs = require('fs');
const os = require('os');
const path = require('path');

const SKILL = 'o-mago-orquestrador';
const SRC = __dirname;
const PAYLOAD = ['SKILL.md', 'references'];

// Pasta de skills (relativa ao home ou ao projeto) lida por cada provider.
const PROVIDERS = {
  claude: '.claude/skills',
  codex: '.agents/skills',
  gemini: '.agents/skills',
  copilot: '.agents/skills',
  grok: '.grok/skills',
  cursor: '.cursor/skills',
};
// Estes também leem .claude/skills; com claude selecionado, evitamos cópia duplicada.
const READS_CLAUDE = ['grok', 'cursor'];

function usage() {
  console.log(`Uso: node install.js [opções]

Opções:
  --providers <lista>   ${Object.keys(PROVIDERS).join(', ')} (padrão: todos)
  --project [dir]       instala no projeto (padrão: diretório atual) em vez do home
  --link                cria link (junction no Windows) em vez de copiar
  --force               substitui instalação existente diferente
  --uninstall           remove a skill das pastas dos providers
  -h, --help            mostra esta ajuda

Exemplos:
  node install.js
  node install.js --providers claude codex
  node install.js --project ../meu-projeto --providers copilot gemini`);
}

function parseArgs(argv) {
  const opts = { providers: Object.keys(PROVIDERS), root: os.homedir(), link: false, force: false, uninstall: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const hasValue = () => argv[i + 1] !== undefined && !argv[i + 1].startsWith('--');
    if (arg === '--providers') {
      const list = [];
      while (hasValue()) list.push(...argv[++i].split(','));
      opts.providers = [...new Set(list.map((p) => p.trim().toLowerCase()).filter(Boolean))];
    } else if (arg === '--project') {
      opts.root = path.resolve(hasValue() ? argv[++i] : '.');
    } else if (arg === '--link') opts.link = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--uninstall') opts.uninstall = true;
    else if (arg === '-h' || arg === '--help') {
      usage();
      process.exit(0);
    } else throw new Error(`Opção desconhecida: ${arg}`);
  }
  if (!opts.providers.length) throw new Error('Informe ao menos um provider em --providers.');
  const unknown = opts.providers.filter((p) => !PROVIDERS[p]);
  if (unknown.length) throw new Error(`Provider desconhecido: ${unknown.join(', ')}. Válidos: ${Object.keys(PROVIDERS).join(', ')}`);
  return opts;
}

function resolveTargets(providers) {
  const targets = new Map();
  for (const p of providers) {
    const rel = providers.includes('claude') && READS_CLAUDE.includes(p) ? PROVIDERS.claude : PROVIDERS[p];
    if (!targets.has(rel)) targets.set(rel, []);
    targets.get(rel).push(p);
  }
  return targets;
}

function listFiles(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(full, base) : [path.relative(base, full)];
  });
}

function payloadFiles(root) {
  return PAYLOAD.flatMap((item) => {
    const full = path.join(root, item);
    if (!fs.existsSync(full)) return [];
    return fs.statSync(full).isDirectory() ? listFiles(full).map((f) => path.join(item, f)) : [item];
  }).sort();
}

function isSameInstall(dest) {
  const src = payloadFiles(SRC);
  const dst = payloadFiles(dest);
  return src.length === dst.length && src.every((f, i) =>
    f === dst[i] && fs.readFileSync(path.join(SRC, f)).equals(fs.readFileSync(path.join(dest, f))));
}

function isOurSkill(dest) {
  const file = path.join(dest, 'SKILL.md');
  return fs.existsSync(file) && new RegExp(`^name:\\s*${SKILL}\\s*$`, 'm').test(fs.readFileSync(file, 'utf8'));
}

function isLink(p) {
  try {
    return fs.lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

function removeInstall(dest) {
  if (isLink(dest)) {
    // Remove apenas o link, nunca o conteúdo de origem.
    try {
      fs.unlinkSync(dest);
    } catch {
      fs.rmdirSync(dest);
    }
  } else {
    fs.rmSync(dest, { recursive: true, force: true });
  }
}

function install(dest, opts) {
  const exists = fs.existsSync(dest) || isLink(dest);
  if (exists) {
    const link = isLink(dest);
    let real = null;
    try {
      real = fs.realpathSync(dest);
    } catch {
      // Link quebrado: pode ser substituído.
    }
    const linkedToSrc = real !== null && path.resolve(real) === path.resolve(SRC);
    if (linkedToSrc && (opts.link || !opts.force)) return 'já vinculada (use --force sem --link para trocar por cópia)';
    if (!opts.link && !link && isSameInstall(dest)) return 'já atualizada';
    if (!link && !isOurSkill(dest)) return `IGNORADA: ${dest} contém outra skill ou arquivos alheios; remova manualmente`;
    if (!opts.force && !(link && real === null)) return 'IGNORADA: já existe uma versão diferente (use --force para substituir)';
    removeInstall(dest);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (opts.link) {
    fs.symlinkSync(SRC, dest, 'junction');
    return exists ? 'link recriado' : 'link criado';
  }
  fs.mkdirSync(dest);
  for (const item of PAYLOAD) fs.cpSync(path.join(SRC, item), path.join(dest, item), { recursive: true });
  return exists ? 'substituída' : 'instalada';
}

function uninstall(dest) {
  if (!fs.existsSync(dest) && !isLink(dest)) return 'não instalada';
  if (!isLink(dest) && !isOurSkill(dest)) return `IGNORADA: ${dest} não parece ser esta skill`;
  if (!isLink(dest) && path.resolve(dest) === path.resolve(SRC)) return 'IGNORADA: é a pasta de origem';
  removeInstall(dest);
  return 'removida';
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    usage();
    process.exit(1);
  }
  let failed = false;
  for (const [rel, providers] of resolveTargets(opts.providers)) {
    const dest = path.join(opts.root, rel, SKILL);
    try {
      const status = opts.uninstall ? uninstall(dest) : install(dest, opts);
      if (status.startsWith('IGNORADA')) failed = true;
      console.log(`[${providers.join(', ')}] ${dest}: ${status}`);
    } catch (err) {
      failed = true;
      console.error(`[${providers.join(', ')}] ${dest}: ERRO ${err.message}`);
    }
  }
  process.exit(failed ? 1 : 0);
}

main();
