# Rotina 2027

App web para acompanhar no celular a rotina semanal e os projetos por área (Trabalho, Pessoal, Renda extra, Conteúdo): blocos do dia, check-in diário, registro de ocorrências com CSV e revisão de sexta.

Funciona sem login e sem servidor: os dados ficam **só no aparelho** (armazenamento do navegador). Depois do primeiro acesso, abre sem internet.

## 1. Publicar no GitHub Pages (GitHub Desktop)

1. GitHub Desktop → **File → Add local repository** → escolha esta pasta.
2. **Publish repository** → desmarque **Keep this code private** (o Pages grátis exige repositório público) → Publish.
3. No site do GitHub, no repositório: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/ (root)`** → Save.
4. Em um ou dois minutos o endereço aparece no topo da página de Pages (algo como `https://<usuario>.github.io/rotina-2027/`).

O repositório é público: não coloque dados pessoais no código. Seus projetos ficam no `seed-pessoal.json`, que está no `.gitignore` e nunca é commitado.

## 2. Instalar no iPhone

1. Abra o endereço do Pages no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início** → **Adicionar**.
3. Abra pelo ícone da Tela de Início (é ali que os dados ficam guardados).

## 3. Carregar seus projetos (uma vez)

1. Coloque o `seed-pessoal.json` no iCloud Drive (ou envie para o iPhone pelo app Arquivos).
2. No app, tela **Hoje** → **Importar arquivo** → escolha o `seed-pessoal.json`.
   (Depois, a importação também fica em **Sexta → Backup de tudo**.)

O app abre vazio; sem o seed, use **Carregar exemplo** e edite.

## 4. Backup semanal

O iOS pode apagar dados de sites pouco usados, e PC e iPhone não sincronizam entre si.

- Toda sexta: **Sexta → Backup de tudo → Exportar JSON**; no iPhone abre o menu Compartilhar, escolha **Salvar em Arquivos** (iCloud Drive). Se cancelar, o backup não conta. O app avisa em **Hoje** quando passar de 7 dias sem backup.
- Para restaurar ou levar para outro aparelho: **Importar arquivo** com o JSON exportado (mescla com o que já existe).

## 5. Atualizar o plano sem perder o que já foi feito

Quando o plano muda (rotina, checklists, projetos novos), o `seed-pessoal.json` vira um **arquivo de plano** (`"app": "rotina2027-sugestao"`). Importado pelo mesmo botão, ele:

- acrescenta os projetos que ainda não existem no aparelho;
- atualiza só os projetos e configurações marcados com `rev` maior que o do aparelho, **mantendo o status e as datas dos passos** e os passos criados no próprio aparelho;
- nunca mexe em check-ins, ocorrências, blocos marcados e checklists das semanas.

Pode importar de novo sem duplicar nada. Faça um backup antes, por garantia.

## Blocos da semana

Na rotina, um bloco **sem dia marcado** é um orçamento da semana: aparece em **Hoje** até ser feito as vezes previstas (ex.: 1 vez por semana) e conta na revisão de sexta. Blocos **com dia** (registro diário, revisão de sexta) aparecem só nesses dias.

## Atualizar o app

Edite os arquivos, aumente `VERSAO` em `sw.js` (ex.: `rotina2027-v5`) e o número em "Versão do app" no `index.html`, e faça commit + push pelo GitHub Desktop. Espere uns 10 minutos (o Pages guarda os arquivos em cache) e abra o app no iPhone com internet duas vezes: na primeira ele baixa a versão nova, na segunda já abre com ela. Para conferir: **Sexta → Backup de tudo → "Versão do app"**.

## Arquivos

| Arquivo | Para quê |
| --- | --- |
| `index.html` | o app inteiro (HTML, CSS e JS, sem dependências) |
| `manifest.webmanifest`, `icons/` | instalação na Tela de Início |
| `sw.js` | cache para abrir offline |
| `seed-pessoal.json` | seus projetos; **fora do git** |
