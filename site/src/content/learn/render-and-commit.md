---
title: Рендеринг и применение изменений
---

<Intro>

Прежде чем компоненты появятся на экране, React должен их отрендерить. Понимание этого процесса поможет разобраться, как выполняется код и почему он ведёт себя именно так.

</Intro>

<YouWillLearn>

* Что означает рендеринг в React
* Когда и почему React рендерит компонент
* Какие шаги нужны, чтобы показать компонент на экране
* Почему рендеринг не всегда приводит к обновлению DOM

</YouWillLearn>

Представьте, что ваши компоненты — повара на кухне, которые готовят вкусные блюда из ингредиентов. В этой ситуации React — официант: он принимает заказы гостей и приносит им блюда. Процесс заказа и показа интерфейса состоит из трёх шагов:

1. **Запуск рендеринга** (официант передаёт заказ на кухню).
2. **Рендеринг компонента** (повар готовит заказ).
3. **Применение изменений к DOM** (официант ставит блюдо на стол).

<IllustrationBlock sequential>
  <Illustration caption="Запуск" alt="React в роли официанта в ресторане принимает заказы пользователей и относит их на кухню компонентов." src="/images/docs/illustrations/i_render-and-commit1.png" />
  <Illustration caption="Рендеринг" alt="Повар Карточек передаёт React новую карточку." src="/images/docs/illustrations/i_render-and-commit2.png" />
  <Illustration caption="Применение" alt="React приносит карточку пользователю за столик." src="/images/docs/illustrations/i_render-and-commit3.png" />
</IllustrationBlock>

## Шаг 1. Запуск рендеринга {/*step-1-trigger-a-render*/}

Есть две причины, по которым компонент рендерится:

1. Выполняется **первый рендеринг** компонента.
2. Обновилось **состояние самого компонента или одного из его предков.**

### Первый рендеринг {/*initial-render*/}

При запуске приложения нужно запустить первый рендеринг. Фреймворки и песочницы иногда скрывают этот код, но он выполняется вызовом [`createRoot`](/reference/react-dom/client/createRoot) с целевым DOM-узлом, а затем вызовом метода `render` с вашим компонентом:

<Sandpack>

```js src/index.js active
import Image from './Image.js';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'))
root.render(<Image />);
```

```js src/Image.js
export default function Image() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/ZF6s192.jpg"
      alt="'Floralis Genérica' by Eduardo Catalano: a gigantic metallic flower sculpture with reflective petals"
    />
  );
}
```

</Sandpack>

Попробуйте закомментировать вызов `root.render()` и посмотрите, как компонент исчезнет!

### Повторный рендеринг при обновлении состояния {/*re-renders-when-state-updates*/}

После первого рендеринга можно запускать новые, обновляя состояние компонента с помощью [функции `set`.](/reference/react/useState#setstate) Обновление состояния компонента автоматически ставит рендеринг в очередь. (Представьте, что после первого заказа гость ресторана заказывает чай, десерт и другие блюда в зависимости от того, насколько он голоден или хочет пить.)

<IllustrationBlock sequential>
  <Illustration caption="Обновление состояния…" alt="React в роли официанта подаёт пользователю карточку. Пользователь изображён как посетитель, вместо головы у которого курсор; он просит розовую карточку вместо чёрной." src="/images/docs/illustrations/i_rerender1.png" />
  <Illustration caption="…запускает…" alt="React возвращается на кухню компонентов и говорит повару Карточек, что нужна розовая карточка." src="/images/docs/illustrations/i_rerender2.png" />
  <Illustration caption="…рендеринг!" alt="Повар Карточек передаёт React розовую карточку." src="/images/docs/illustrations/i_rerender3.png" />
</IllustrationBlock>

## Шаг 2. React рендерит компоненты {/*step-2-react-renders-your-components*/}

После запуска рендеринга React вызывает компоненты, чтобы определить, что показать на экране. **«Рендеринг» означает, что React вызывает ваши компоненты.**

* **При первом рендеринге** React вызывает корневой компонент.
* **При следующих рендерингах** React вызывает функциональный компонент, обновление состояния которого запустило рендеринг.

Этот процесс рекурсивный: если обновлённый компонент возвращает другой компонент, следующим React отрендерит _его_. Если тот тоже возвращает компонент, React отрендерит _его_ — и так далее. Процесс продолжится, пока не останется вложенных компонентов и React не будет точно знать, что показать на экране.

В следующем примере React несколько раз вызовет `Gallery()` и `Image()`:

<Sandpack>

```js src/Gallery.js active
export default function Gallery() {
  return (
    <section>
      <h1>Inspiring Sculptures</h1>
      <Image />
      <Image />
      <Image />
    </section>
  );
}

function Image() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/ZF6s192.jpg"
      alt="'Floralis Genérica' by Eduardo Catalano: a gigantic metallic flower sculpture with reflective petals"
    />
  );
}
```

```js src/index.js
import Gallery from './Gallery.js';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'))
root.render(<Gallery />);
```

```css
img { margin: 0 10px 10px 0; }
```

</Sandpack>

* **При первом рендеринге** React [создаст DOM-узлы](https://developer.mozilla.org/docs/Web/API/Document/createElement) для `<section>`, `<h1>` и трёх тегов `<img>`.
* **При повторном рендеринге** React вычислит, изменились ли какие-либо их свойства с предыдущего рендеринга. До следующего шага — этапа применения изменений — React ничего не будет делать с этой информацией.

<Pitfall>

Рендеринг всегда должен быть [чистым вычислением](/learn/keeping-components-pure):

* **Одинаковый ввод — одинаковый результат.** При одинаковых входных данных компонент всегда должен возвращать одинаковый JSX. (Если посетитель заказал салат с помидорами, ему не должны принести салат с луком!)
* **Компонент занимается только своим делом.** Он не должен изменять объекты или переменные, существовавшие до рендеринга. (Один заказ не должен менять заказ другого посетителя.)

Иначе по мере усложнения кодовой базы могут появиться непонятные ошибки и непредсказуемое поведение. В строгом режиме (Strict Mode) React вызывает функцию каждого компонента дважды, что помогает выявлять ошибки, связанные с нечистыми функциями.

</Pitfall>

<DeepDive>

#### Оптимизация производительности {/*optimizing-performance*/}

Рендеринг всех компонентов внутри обновлённого компонента не всегда оптимален, если обновлённый компонент находится высоко в дереве. Если вы столкнётесь с проблемой производительности, её можно решить несколькими способами, описанными в разделе [«Производительность»](https://reactjs.org/docs/optimizing-performance.html). **Не оптимизируйте заранее!**

</DeepDive>

## Шаг 3. React применяет изменения к DOM {/*step-3-react-commits-changes-to-the-dom*/}

После вызова и рендеринга компонентов React изменяет DOM.

* **При первом рендеринге** React использует DOM API [`appendChild()`](https://developer.mozilla.org/docs/Web/API/Node/appendChild), чтобы вывести на экран все созданные DOM-узлы.
* **При повторном рендеринге** React выполняет только минимально необходимые операции (вычисленные во время рендеринга!), чтобы DOM соответствовал последнему результату.

**React меняет DOM-узлы, только если результаты рендеринга различаются.** Например, вот компонент, который каждую секунду рендерится с новыми пропсами от родителя. Обратите внимание: можно ввести текст в `<input>` и обновить его `value`, но при повторном рендеринге компонента текст не исчезает:

<Sandpack>

```js src/Clock.js active
export default function Clock({ time }) {
  return (
    <>
      <h1>{time}</h1>
      <input />
    </>
  );
}
```

```js src/App.js hidden
import { useState, useEffect } from 'react';
import Clock from './Clock.js';

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const time = useTime();
  return (
    <Clock time={time.toLocaleTimeString()} />
  );
}
```

</Sandpack>

Это работает потому, что на последнем шаге React обновляет только содержимое `<h1>` новым значением `time`. Он видит, что `<input>` находится в том же месте JSX, что и прежде, поэтому не трогает ни сам `<input>`, ни его `value`!

## Эпилог: отрисовка браузером {/*epilogue-browser-paint*/}

После завершения рендеринга и обновления DOM браузер перерисовывает экран. Хотя этот процесс называют «рендерингом браузера», в документации мы будем называть его «отрисовкой», чтобы избежать путаницы.

<Illustration alt="Браузер отрисовывает натюрморт с карточкой." src="/images/docs/illustrations/i_browser-paint.png" />

<Recap>

* Любое обновление экрана в приложении на React выполняется в три этапа:
  1. Запуск.
  2. Рендеринг.
  3. Применение изменений.
* Используйте строгий режим, чтобы находить ошибки в компонентах.
* React не меняет DOM, если результат рендеринга совпадает с предыдущим.

</Recap>
