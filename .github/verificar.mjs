// Verificações do app antes de publicar. Uso: node .github/verificar.mjs
// Com BASE=origin/main, também exige versão nova quando o app muda.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const erros = [];
const confere = (ok, msg) => { if (!ok) erros.push(msg); };
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const versaoDe = sw => Number(sw.match(/VERSAO\s*=\s*'rotina2027-v(\d+)'/)?.[1]);

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');

// Sintaxe do JavaScript (compila sem executar)
const compila = (codigo, nome) => {
  try { new vm.Script(codigo, { filename: nome }); } catch (e) { erros.push(`${nome}: ${e.message}`); }
};
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
confere(scripts.length > 0, 'index.html: nenhum <script> encontrado');
scripts.forEach((m, i) => compila(m[1], `index.html (script ${i + 1})`));
compila(sw, 'sw.js');

// Manifest e ícones
try {
  const manifest = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
  for (const i of manifest.icons ?? []) confere(existsSync(i.src), `manifest: falta o arquivo ${i.src}`);
} catch (e) { erros.push(`manifest.webmanifest: ${e.message}`); }

// Arquivos do cache offline: se faltar um, o service worker não instala
const lista = sw.match(/ARQUIVOS\s*=\s*\[([^\]]*)\]/)?.[1] ?? '';
const cache = [...lista.matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(Boolean);
confere(cache.length > 0, 'sw.js: lista ARQUIVOS não encontrada');
for (const a of cache) confere(existsSync(a), `sw.js: ARQUIVOS cita ${a}, que não existe`);

// Versão igual nos dois lugares
const versao = versaoDe(sw);
const versaoTela = Number(html.match(/Versão do app: (\d+)/)?.[1]);
confere(versao > 0 && versao === versaoTela, `versão diferente: sw.js tem ${versao}, index.html tem ${versaoTela}`);

// Dados pessoais fora do git (o repositório é público)
confere(!git('ls-files', 'seed-pessoal.json').trim(), 'seed-pessoal.json está no git: ele é pessoal e o repositório é público');

// Versão nova quando o app muda
if (process.env.BASE) {
  const mudou = git('diff', '--name-only', `${process.env.BASE}...HEAD`).split('\n').filter(f => f === 'sw.js' || cache.includes(f));
  if (mudou.length) {
    const antes = versaoDe(git('show', `${process.env.BASE}:sw.js`));
    confere(versao > antes, `${mudou.join(', ')} mudou, mas a versão não subiu (continua ${versao})`);
  }
}

if (erros.length) {
  console.error(erros.map(e => `ERRO: ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Tudo certo (versão ${versao}).`);
