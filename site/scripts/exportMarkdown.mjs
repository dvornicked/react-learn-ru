import {copyFileSync} from 'node:fs';
import manifest from '../src/readerManifest.json' with {type: 'json'};

// На GitHub Pages кнопка «Копировать статью» получает Markdown без API Next.js.
const paths = ['/learn'];
for (const article of manifest.articles) {
  paths.push(article.path, '/original' + article.path);
}

for (const path of paths) {
  copyFileSync(`src/content${path}.md`, `out${path}.md`);
}
