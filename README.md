# Rotina 2027

App web para acompanhar no celular a rotina semanal e os projetos por área (Trabalho, Pessoal, Renda extra, Conteúdo): o próximo passo de cada área, registro em um toque, ocorrências com CSV e revisão da semana.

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
   (Depois, a importação também fica em **Semana → Importar e restaurar**.)

O app abre vazio; sem o seed, use **Carregar exemplo** e edite.

## 4. Backup semanal

O iOS pode apagar dados de sites pouco usados, e PC e iPhone não sincronizam entre si.

- Toda sexta: **Semana → Fazer backup**; no iPhone abre o menu Compartilhar, escolha **Salvar em Arquivos** (iCloud Drive). Se cancelar, o backup não conta. O app avisa em **Hoje** quando passar de 7 dias sem backup.
- Para restaurar ou levar para outro aparelho: **Importar arquivo** com o JSON exportado (mescla com o que já existe).

## 5. Atualizar o plano sem perder o que já foi feito

Quando o plano muda (rotina, checklists, projetos novos), o `seed-pessoal.json` vira um **arquivo de plano** (`"app": "rotina2027-sugestao"`). Importado pelo mesmo botão, ele:

- acrescenta os projetos que ainda não existem no aparelho;
- atualiza só os projetos e configurações marcados com `rev` maior que o do aparelho, **mantendo o status e as datas dos passos** e os passos criados no próprio aparelho;
- nunca mexe em check-ins, ocorrências, blocos marcados e checklists das semanas.

Pode importar de novo sem duplicar nada. Faça um backup antes, por garantia.

Para saber antes o que a importação vai fazer, compare um backup recente com o plano (nada é alterado):

```
node .github/sincronia.mjs <backup.json> [seed-pessoal.json]
```

Ela usa a própria função de importação do `index.html` e mostra os projetos que vão atualizar, os passos novos e os que mudam de texto, e alerta quando o plano mudou sem subir a `rev` ou quando o projeto está arquivado no aparelho (a importação não desarquiva). Um passo tirado do plano continua no aparelho: para aposentá-lo, troque o texto (por exemplo "Superado: …") e marque como feito.

## Como usar no dia a dia

- **Hoje** mostra até 3 passos, um por área. Toque em **Avancei** ou **Terminei**: o dia está registrado. A nota é opcional e dá para desfazer.
- As bolinhas do topo são os dias da semana; toque num dia passado para registrar o que esqueceu.
- **Perdi tempo no suporte** registra versão errada ou ambiente difícil de reproduzir, só com código anônimo de cliente.
- **Semana** tem 3 perguntas, o backup e, recolhidos, a revisão completa e o histórico. A meta é avançar em 3 dias úteis: sábado e domingo são descanso, não contam na meta e registrar neles é opcional.

## Atualizar o app

Edite os arquivos, aumente `VERSAO` em `sw.js` (ex.: `rotina2027-v7`) e o número em "Versão do app" no `index.html`, e, numa branch, faça commit + push pelo GitHub Desktop; abra o PR e mescle com o CI verde. Espere uns 10 minutos (o Pages guarda os arquivos em cache) e abra o app no iPhone com internet duas vezes: na primeira ele baixa a versão nova, na segunda já abre com ela. Para conferir: **Semana → Importar e restaurar → "Versão do app"**.

## Verificação automática (CI)

Cada pull request roda [`ci.yml`](.github/workflows/ci.yml), que executa `node .github/verificar.mjs` e confere:

- a sintaxe do JavaScript em `index.html` e `sw.js`;
- se o manifest é válido e se os ícones e os arquivos do cache offline existem;
- se `VERSAO` (em `sw.js`) e "Versão do app" (em `index.html`) têm o mesmo número;
- se a versão subiu quando o app mudou (senão o iPhone não baixa a atualização);
- se o `seed-pessoal.json` ficou fora do git;
- se a importação do plano mantém status e não duplica nada (`node .github/sincronia.mjs --autoteste`, com dados de mentira).

A `main` só recebe mudança por PR com o CI verde, então o push direto pelo GitHub Desktop não funciona: crie uma branch e abra um PR.

## Arquivos

| Arquivo | Para quê |
| --- | --- |
| `index.html` | o app inteiro (HTML, CSS e JS, sem dependências) |
| `manifest.webmanifest`, `icons/` | instalação na Tela de Início |
| `sw.js` | cache para abrir offline |
| `seed-pessoal.json` | seus projetos; **fora do git** |
| `.github/sincronia.mjs` | compara um backup com o plano antes de importar |
