// Compara um backup do aparelho com um arquivo de plano e simula a importação
// com a própria função applySuggestion do index.html. Não altera nenhum arquivo.
// Uso:  node .github/sincronia.mjs <backup.json> [seed-pessoal.json]
//       node .github/sincronia.mjs --autoteste   (roda no CI com dados de mentira)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const clone = o => JSON.parse(JSON.stringify(o));

// Extrai okId, isObj e applySuggestion do index.html e roda num contexto isolado
function importar(estado, plano) {
  const linhas = readFileSync('index.html', 'utf8').split(/\r?\n/);
  const ini = linhas.findIndex(l => l.startsWith('const okId='));
  const fim = linhas.findIndex((l, i) => i > ini && l === '}');
  if (ini < 0 || fim < 0) throw new Error('applySuggestion não encontrada no index.html');
  const ctx = vm.createContext({ S: estado, plano });
  // importa duas vezes: a segunda deve dar 0/0/0 (nada duplica)
  return vm.runInContext(linhas.slice(ini, fim + 1).join('\n') + '\n;[applySuggestion(plano), applySuggestion(plano)]', ctx);
}

function comparar(B, P) {
  const linhas = [], alertas = [];
  for (const id of new Set([...Object.keys(B.projetos || {}), ...Object.keys(P.projetos || {})])) {
    const d = B.projetos?.[id], s = P.projetos?.[id];
    if (!s) { linhas.push(`  ${id}: só no aparelho${d.arquivado ? ' (arquivado)' : ''}`); continue; }
    if (!d) { linhas.push(`  ${id}: novo no plano (será adicionado)`); continue; }
    const rd = +d.rev || 0, rs = +s.rev || 0;
    const campos = ['nome', 'estado', 'ciclo', 'pronto', 'nota'].filter(k => (d[k] || '') !== (s[k] || ''));
    const dp = d.passos || [], sp = s.passos || [];
    const novos = sp.filter(x => !dp.some(y => y.id === x.id)).map(x => x.id);
    const soAp = dp.filter(x => !sp.some(y => y.id === x.id)).map(x => x.id);
    const texto = sp.filter(x => { const y = dp.find(z => z.id === x.id); return y && y.t !== x.t; }).map(x => x.id);
    const difere = campos.length || novos.length || soAp.length || texto.length;
    if (d.arquivado && !s.arquivado) alertas.push(`${id}: arquivado no aparelho, ativo no plano (a importação não desarquiva)`);
    if (rs === rd && difere) alertas.push(`${id}: mesma rev ${rd}, mas o conteúdo difere (a mudança não chega ao aparelho)`);
    if (rs < rd) alertas.push(`${id}: aparelho em rev ${rd}, plano em ${rs}`);
    if (!difere && rs === rd) continue;
    linhas.push(`  ${id}: rev ${rd} -> ${rs} (${rs > rd ? 'vai atualizar' : rs === rd ? 'igual, ignora' : 'aparelho à frente, ignora'})`);
    if (campos.length) linhas.push(`     campos: ${campos.join(', ')}`);
    if (novos.length) linhas.push(`     passos novos: ${novos.join(', ')}`);
    if (texto.length) linhas.push(`     texto muda: ${texto.join(', ')}`);
    if (soAp.length) linhas.push(`     só no aparelho (ficam): ${soAp.join(', ')}`);
  }
  linhas.push('', '== Configuração ==');
  for (const k of new Set([...Object.keys(B.config || {}), ...Object.keys(P.config || {})])) {
    const rd = +B.config?.[k]?.rev || 0, rs = +P.config?.[k]?.rev || 0;
    linhas.push(`  ${k}: rev ${rd} -> ${rs} (${rs > rd ? 'vai atualizar' : 'ignora'})`);
  }

  const S = clone({ projetos: B.projetos || {}, config: B.config || {}, checkins: B.checkins || {}, ocorr: B.ocorr || {}, semanas: B.semanas || {}, dias: B.dias || {} });
  const [r, r2] = importar(S, clone(P));
  const mudaram = [];
  for (const [id, p] of Object.entries(B.projetos || {})) for (const x of p.passos || []) {
    const y = (S.projetos[id].passos || []).find(z => z.id === x.id);
    if (!y || y.status !== x.status || (y.doneAt || '') !== (x.doneAt || '')) mudaram.push(`${id}/${x.id}`);
  }
  const intactos = ['checkins', 'ocorr', 'semanas', 'dias'].every(k => Object.keys(S[k]).length === Object.keys(B[k] || {}).length);
  return { linhas, alertas, r, r2, mudaram, intactos };
}

function relatorio(B, P, res) {
  console.log(`Backup ${B.exportado || '?'} | plano ${P.exportado || '?'}\n\n== Projetos ==`);
  console.log(res.linhas.join('\n'));
  console.log(`\n== Simulação ==\n  ${res.r.novos} novos, ${res.r.atual} atualizados, ${res.r.cfg} configurações | reimportar: ${res.r2.novos}/${res.r2.atual}/${res.r2.cfg}`);
  console.log(`  status e datas preservados: ${res.mudaram.length ? 'NÃO: ' + res.mudaram.join(', ') : 'sim'}`);
  console.log(`  check-ins, ocorrências, semanas e dias: ${res.intactos ? 'intactos' : 'MUDARAM'}`);
  console.log(`\n== Alertas ==\n${res.alertas.length ? res.alertas.map(a => '  ' + a).join('\n') : '  nenhum'}`);
}

if (process.argv[2] === '--autoteste') {
  const passo = (id, status, extra = {}) => ({ id, t: `passo ${id}`, status, ...extra });
  const B = {
    projetos: {
      a: { nome: 'A', rev: 1, passos: [passo('1', 'feito', { doneAt: '2026-12-01' }), passo('2', 'andamento'), passo('x', 'pendente')] },
      b: { nome: 'B', rev: 2, arquivado: true, passos: [passo('1', 'pendente')] },
    },
    config: { checks: { rev: 1, pessoal: ['um'] } },
    checkins: { c1: { data: '2026-12-01', projeto: 'a', passo: '1' } }, ocorr: {}, semanas: {}, dias: {},
  };
  const P = {
    app: 'rotina2027-sugestao',
    projetos: {
      a: { nome: 'A', rev: 2, passos: [passo('1', 'pendente'), { ...passo('2', 'pendente'), t: 'novo texto' }, passo('3', 'pendente')] },
      b: { nome: 'B', rev: 2, passos: [{ ...passo('1', 'pendente'), t: 'outro' }] },
      c: { nome: 'C', rev: 1, passos: [] },
    },
    config: { checks: { rev: 2, pessoal: ['um', 'dois'] } },
  };
  const res = comparar(B, P);
  const falhas = [];
  const espera = (ok, msg) => { if (!ok) falhas.push(msg); };
  espera(res.r.novos === 1 && res.r.atual === 1 && res.r.cfg === 1, `contagem inesperada: ${JSON.stringify(res.r)}`);
  espera(res.r2.novos + res.r2.atual + res.r2.cfg === 0, 'reimportar mudou algo');
  espera(res.mudaram.length === 0, `status mudaram: ${res.mudaram}`);
  espera(res.intactos, 'check-ins mudaram');
  espera(res.alertas.some(a => a.startsWith('b: mesma rev')), 'faltou o alerta de mesma rev');
  espera(res.alertas.some(a => a.startsWith('b: arquivado')), 'faltou o alerta de arquivado');
  if (falhas.length) { console.error(falhas.map(f => `ERRO: ${f}`).join('\n')); process.exit(1); }
  console.log('Sincronia: autoteste ok.');
} else {
  const [bkp, plano = 'seed-pessoal.json'] = process.argv.slice(2);
  if (!bkp) { console.error('Uso: node .github/sincronia.mjs <backup.json> [seed-pessoal.json]'); process.exit(2); }
  const B = JSON.parse(readFileSync(bkp, 'utf8')), P = JSON.parse(readFileSync(plano, 'utf8'));
  relatorio(B, P, comparar(B, P));
}
