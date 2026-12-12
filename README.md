# React Learn на русском

[Читать на GitHub Pages](https://dvornicked.github.io/react-learn-ru/) · [Первая глава](https://dvornicked.github.io/react-learn-ru/learn/render-and-commit/)

22 главы React Learn на русском языке с английскими оригиналами, интерактивными примерами и упражнениями. Среди них урок «Извлечение логики состояния в редьюсер».

## Локальный запуск

Понадобятся Node.js 24 или новее и Corepack.

```sh
cd site
corepack yarn install --frozen-lockfile --ignore-scripts
corepack yarn next build --no-lint
corepack yarn start --hostname 127.0.0.1 --port 8767
```

- [Оглавление](http://127.0.0.1:8767/learn)
- [Урок про редьюсер](http://127.0.0.1:8767/learn/extracting-state-logic-into-a-reducer)

Песочницы Sandpack загружаются из сети. Сайт использует системные шрифты, пока фирменные веб-шрифты не скачаны. Их можно загрузить из папки `site` командой `node scripts/downloadFonts.mjs`.

Русские главы лежат в `site/src/content/learn/`, английские оригиналы — в `site/src/content/original/learn/`.

## Публикация

При обновлении `main` GitHub Actions собирает и публикует сайт. Чтобы повторить сборку после установки зависимостей, выполните в папке `site` команду `NEXT_PUBLIC_BASE_PATH=/react-learn-ru corepack yarn build:pages`. Готовый сайт появится в `site/out/`.

## Источник

Неофициальный перевод и адаптация [React.dev](https://github.com/reactjs/react.dev/tree/46a54e0592729712b7640308b53268e84fdc7c9f). Документация и иллюстрации — Meta Platforms, Inc. и авторы React. [Лицензия на документацию CC BY 4.0](site/LICENSE-DOCS.md).
