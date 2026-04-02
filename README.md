# Gerenciamento de Idiomas | Snippets

O ecossistema do Snippets é automatizado. Para adicionar um novo idioma (como Espanhol), siga as etapas abaixo. O sistema se encarregará de gerar as páginas do site institucional, atualizar o 404 dinâmico e disponibilizar a tradução dentro do Web App.

---

## PARTE 1: Tradução e Site Institucional

### Passo 1: Criar o arquivo de tradução
Crie um novo arquivo com a sigla do idioma na pasta de traduções.
**Caminho:** `src/locales/es.js`
(Recomendação: Copie o conteúdo de `pt.js` ou `en.js` para usar como base).

### Passo 2: Registrar o idioma no Build
Abra o script gerador de páginas e importe o novo arquivo.
**Caminho:** `src/scripts/build-pages.js`

Altere o topo do arquivo importando a nova sigla e adicionando-a ao objeto `locales`:

```javascript
import pt from '../locales/pt.js';
import en from '../locales/en.js';
import es from '../locales/es.js';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const locales = { pt, en, es };
```

### Passo 3: Adicionar o link no Menu do Site
Para que o usuário consiga selecionar o novo idioma na Landing Page, adicione o botão no Header.
**Caminho:** `src/components/header.html`

Dentro da tag `<div id="langPopover"...>`, adicione o link do novo idioma apontando para a pasta raiz dele e usando o atributo `data-lang`:

```html
<a href="/es/" data-lang="es" class="flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-all duration-300 text-text-secondary hover:bg-bg-tertiary hover:text-text-primary">
    Español
</a>
```

### Passo 4: Gerar as páginas
Se o seu servidor de desenvolvimento (`npm run dev`) já estiver rodando, basta salvar o arquivo `build-pages.js` que o Vite recompilará tudo automaticamente.

Se quiser rodar o processo manualmente para gerar as pastas `/es/` e injetar as tags SEO, execute no terminal:

```bash
node src/scripts/build-pages.js
```

---

## PARTE 2: Atualização no App (Cofre)

O sistema interno do app em `/app/` já lê a pasta `src/locales/` e carrega o idioma de forma totalmente automatizada. A única etapa necessária é adicionar o botão visual nas Configurações para o usuário clicar.

### Passo 5: Adicionar o Botão nas Configurações
Abra o HTML do App e adicione o botão de seleção do novo idioma.
**Caminho:** `src/app/index.html`

Procure por `<div id="settingsBalloon"...>` e adicione o novo botão junto aos demais (dentro da div que contém os botões Pt e En):

```html
<button id="langEsBtn" class="bg-bg-tertiary text-text-primary border-none py-3 px-4 rounded-full cursor-pointer text-base font-bold transition-colors hover:bg-bg-button-hover active:opacity-70">
    Español
</button>
```

### Passo 6: Registrar o clique no JavaScript do App
Abra o controlador de configurações do App para dar vida ao botão.
**Caminho:** `src/app/settings.js`

Adicione a leitura do botão recém-criado e associe-o à função de mudança de idioma `changeLanguage('es')`.