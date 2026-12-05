---
title: Совместное использование состояния между компонентами
---

<Intro>

Иногда нужно, чтобы состояние двух компонентов всегда менялось одновременно. Для этого удалите состояние из обоих компонентов, перенесите его в ближайший общий родительский компонент, а затем передайте дочерним компонентам через пропсы. Это называется *подъёмом состояния* и встречается в коде на React очень часто.

</Intro>

<YouWillLearn>

- Как совместно использовать состояние компонентов, подняв его выше
- Что такое управляемые и неуправляемые компоненты

</YouWillLearn>

## Подъём состояния на примере {/*lifting-state-up-by-example*/}

В этом примере родительский компонент `Accordion` отображает две отдельные панели `Panel`:

* `Accordion`
  - `Panel`
  - `Panel`

В каждом компоненте `Panel` есть булево состояние `isActive`, определяющее, видимо ли его содержимое.

Нажмите кнопку «Показать» у обеих панелей:

<Sandpack>

```js
import { useState } from 'react';

function Panel({ title, children }) {
  const [isActive, setIsActive] = useState(false);
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={() => setIsActive(true)}>
          Show
        </button>
      )}
    </section>
  );
}

export default function Accordion() {
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel title="About">
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel title="Etymology">
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Обратите внимание: нажатие кнопки одной панели не влияет на другую — панели независимы.

<DiagramGroup>

<Diagram name="sharing_state_child" height={367} width={477} alt="Схема дерева из трёх компонентов: родитель Accordion и два дочерних Panel. В обоих Panel значение isActive равно false.">

Изначально `isActive` у каждой панели `Panel` равно `false`, поэтому обе панели свёрнуты.

</Diagram>

<Diagram name="sharing_state_child_clicked" height={367} width={480} alt="Та же схема, что и на предыдущей иллюстрации; значение isActive первого дочернего Panel выделено, показывая, что после нажатия оно стало true. У второго Panel значение по-прежнему false." >

Нажатие кнопки панели `Panel` обновляет только состояние `isActive` этой `Panel`.

</Diagram>

</DiagramGroup>

**Но допустим, нужно изменить поведение так, чтобы одновременно раскрывалась только одна панель.** При раскрытии второй панели первая должна свернуться. Как это сделать?

Чтобы согласовать поведение двух панелей, поднимите их состояние в родительский компонент в три шага:

1. **Удалите** состояние из дочерних компонентов.
2. **Передайте** родителю общие фиксированные данные.
3. **Добавьте** состояние в общий родительский компонент и передайте его вниз вместе с обработчиками событий.

Так компонент `Accordion` сможет управлять обеими панелями `Panel` и раскрывать только одну за раз.

### Шаг 1. Удалите состояние из дочерних компонентов {/*step-1-remove-state-from-the-child-components*/}

Передайте родительскому компоненту управление `isActive` панели `Panel`. Теперь родитель будет передавать `isActive` в `Panel` через пропс. Для начала **удалите эту строку** из компонента `Panel`:

```js
const [isActive, setIsActive] = useState(false);
```

Вместо этого добавьте `isActive` в список пропсов `Panel`:

```js
function Panel({ title, children, isActive }) {
```

Теперь родительский компонент `Panel` может *управлять* `isActive`, [передавая значение через пропс.](/learn/passing-props-to-a-component) Сам же компонент `Panel` больше *не управляет* значением `isActive` — теперь это задача родителя!

### Шаг 2. Передайте фиксированные данные из общего родителя {/*step-2-pass-hardcoded-data-from-the-common-parent*/}

Чтобы поднять состояние, найдите ближайший общий родительский компонент *обоих* дочерних компонентов, которыми нужно согласованно управлять:

* `Accordion` *(ближайший общий родитель)*
  - `Panel`
  - `Panel`

В этом примере это `Accordion`. Он находится выше обеих панелей и может управлять их пропсами, поэтому станет «источником истины» о том, какая панель активна. Пусть `Accordion` передаёт обеим панелям фиксированное значение `isActive` (например, `true`):

<Sandpack>

```js
import { useState } from 'react';

export default function Accordion() {
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel title="About" isActive={true}>
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel title="Etymology" isActive={true}>
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}

function Panel({ title, children, isActive }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={() => setIsActive(true)}>
          Show
        </button>
      )}
    </section>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Попробуйте изменить фиксированные значения `isActive` в компоненте `Accordion` и посмотрите, как меняется экран.

### Шаг 3. Добавьте состояние в общий родительский компонент {/*step-3-add-state-to-the-common-parent*/}

Подъём состояния часто меняет саму природу хранимого состояния.

В этом случае активной должна быть только одна панель. Значит, общий родительский компонент `Accordion` должен хранить сведения о том, *какая* панель активна. Вместо значения типа `boolean` переменную состояния можно задать числом — индексом активной панели `Panel`:

```js
const [activeIndex, setActiveIndex] = useState(0);
```

Если `activeIndex` равен `0`, активна первая панель, а если `1` — вторая.

Нажатие кнопки «Показать» в любой панели `Panel` должно изменить активный индекс в `Accordion`. Компонент `Panel` не может напрямую задать состояние `activeIndex`, потому что оно объявлено внутри `Accordion`. Компоненту `Accordion` нужно явно разрешить компоненту `Panel` изменять его состояние, [передав обработчик события через пропс](/learn/responding-to-events#passing-event-handlers-as-props):

```js
<>
  <Panel
    isActive={activeIndex === 0}
    onShow={() => setActiveIndex(0)}
  >
    ...
  </Panel>
  <Panel
    isActive={activeIndex === 1}
    onShow={() => setActiveIndex(1)}
  >
    ...
  </Panel>
</>
```

Теперь кнопка `<button>` внутри `Panel` использует пропс `onShow` как обработчик нажатия:

<Sandpack>

```js
import { useState } from 'react';

export default function Accordion() {
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel
        title="About"
        isActive={activeIndex === 0}
        onShow={() => setActiveIndex(0)}
      >
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel
        title="Etymology"
        isActive={activeIndex === 1}
        onShow={() => setActiveIndex(1)}
      >
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}

function Panel({
  title,
  children,
  isActive,
  onShow
}) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={onShow}>
          Show
        </button>
      )}
    </section>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Подъём состояния завершён! Перемещение состояния в общий родительский компонент позволило согласовать поведение обеих панелей. Использование активного индекса вместо двух флагов «показана» гарантировало, что активна только одна панель. Передача обработчика события дочернему компоненту позволила ему изменять состояние родителя.

<DiagramGroup>

<Diagram name="sharing_state_parent" height={385} width={487} alt="Схема дерева из трёх компонентов: родитель Accordion и два дочерних Panel. В Accordion значение activeIndex равно нулю; первому Panel передаётся isActive=true, второму — isActive=false." >

Изначально `activeIndex` компонента `Accordion` равен `0`, поэтому первая панель `Panel` получает `isActive = true`.

</Diagram>

<Diagram name="sharing_state_parent_clicked" height={385} width={521} alt="Та же схема, что и на предыдущей иллюстрации. После нажатия activeIndex родительского Accordion изменяется на единицу. Поток данных к обоим дочерним Panel выделен, переданные им значения isActive меняются на противоположные: первому передаётся false, второму — true." >

Когда состояние `activeIndex` компонента `Accordion` меняется на `1`, значение `isActive = true` получает вторая панель `Panel`.

</Diagram>

</DiagramGroup>

<DeepDive>

#### Управляемые и неуправляемые компоненты {/*controlled-and-uncontrolled-components*/}

Компонент с локальным состоянием часто называют «неуправляемым». Например, исходный компонент `Panel` с переменной состояния `isActive` — неуправляемый, потому что его родитель не может влиять на активность панели.

Компонент называют «управляемым», если важные сведения о нём задаются пропсами, а не его собственным локальным состоянием. Тогда родительский компонент может полностью определять его поведение. Итоговый компонент `Panel` с пропсом `isActive` управляется компонентом `Accordion`.

Неуправляемые компоненты проще использовать внутри родительских, потому что им требуется меньше настроек. Но согласованно управлять несколькими такими компонентами сложнее. Управляемые компоненты обладают максимальной гибкостью, но родитель должен полностью настраивать их через пропсы.

На практике «управляемый» и «неуправляемый» — не строгие технические термины: обычно в компоненте сочетаются локальное состояние и пропсы. Но это полезный способ обсуждать устройство компонентов и их возможности.

Создавая компонент, подумайте, какими данными в нём следует управлять через пропсы, а какие оставить неуправляемыми и хранить в состоянии. При необходимости всё можно будет переделать позже.

</DeepDive>

## Единый источник истины для каждого состояния {/*a-single-source-of-truth-for-each-state*/}

В приложении на React многие компоненты хранят собственное состояние. Часть состояния может «жить» рядом с конечными компонентами (в нижней части дерева), например компонентами полей ввода. Другая часть может «жить» ближе к верхнему уровню приложения. Например, библиотеки клиентской маршрутизации обычно хранят текущий маршрут в состоянии React и передают его вниз через пропсы!

**Для каждой отдельной части состояния выберите компонент, который ею «владеет».** Этот принцип также называют [«единым источником истины».](https://en.wikipedia.org/wiki/Single_source_of_truth) Он не означает, что всё состояние хранится в одном месте. Для _каждой_ части состояния есть _определённый_ компонент, в котором хранится эта информация. Вместо дублирования общего состояния в нескольких компонентах *поднимите его* в общий родительский компонент и *передайте вниз* дочерним компонентам, которым оно нужно.

Пока вы работаете над приложением, оно будет меняться. Пока вы выясняете, где должна «жить» каждая часть состояния, совершенно нормально перемещать его вниз или снова поднимать выше. Это часть процесса!

Чтобы увидеть, как это работает с большим числом компонентов, прочитайте статью [«Мышление в терминах React».](/learn/thinking-in-react)

<Recap>

* Чтобы согласовать два компонента, переместите их состояние в общий родительский компонент.
* Затем передайте сведения вниз через пропсы общего родителя.
* Наконец, передайте обработчики событий вниз, чтобы дочерние компоненты могли менять состояние родителя.
* Полезно различать «управляемые» (задаются пропсами) и «неуправляемые» (задаются состоянием) компоненты.

</Recap>

<Challenges>

#### Синхронизированные поля ввода {/*synced-inputs*/}

Эти два поля ввода независимы. Синхронизируйте их: изменение одного должно обновлять текст в другом, и наоборот.

<Hint>

Нужно поднять их состояние в родительский компонент.

</Hint>

<Sandpack>

```js
import { useState } from 'react';

export default function SyncedInputs() {
  return (
    <>
      <Input label="First input" />
      <Input label="Second input" />
    </>
  );
}

function Input({ label }) {
  const [text, setText] = useState('');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <label>
      {label}
      {' '}
      <input
        value={text}
        onChange={handleChange}
      />
    </label>
  );
}
```

```css
input { margin: 5px; }
label { display: block; }
```

</Sandpack>

<Solution>

Переместите переменную состояния `text` и обработчик `handleChange` в родительский компонент. Затем передайте их обоим компонентам `Input` через пропсы. Так поля останутся синхронизированными.

<Sandpack>

```js
import { useState } from 'react';

export default function SyncedInputs() {
  const [text, setText] = useState('');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <>
      <Input
        label="First input"
        value={text}
        onChange={handleChange}
      />
      <Input
        label="Second input"
        value={text}
        onChange={handleChange}
      />
    </>
  );
}

function Input({ label, value, onChange }) {
  return (
    <label>
      {label}
      {' '}
      <input
        value={value}
        onChange={onChange}
      />
    </label>
  );
}
```

```css
input { margin: 5px; }
label { display: block; }
```

</Sandpack>

</Solution>

#### Фильтрация списка {/*filtering-a-list*/}

В этом примере компонент `SearchBar` хранит собственное состояние `query`, управляющее полем ввода. Родительский компонент `FilterableList` показывает список элементов в `List`, но не учитывает поисковый запрос.

Используйте функцию `filterItems(foods, query)`, чтобы фильтровать список по запросу. Проверьте изменения: при вводе `"s"` в поле должны остаться `"Sushi"`, `"Shish kebab"` и `"Dim sum"`.

Обратите внимание: функция `filterItems` уже реализована и импортирована, поэтому писать её не нужно!

<Hint>

Удалите состояние `query` и обработчик `handleChange` из `SearchBar` и перенесите их в `FilterableList`. Затем передайте их в `SearchBar` как пропсы `query` и `onChange`.

</Hint>

<Sandpack>

```js
import { useState } from 'react';
import { foods, filterItems } from './data.js';

export default function FilterableList() {
  return (
    <>
      <SearchBar />
      <hr />
      <List items={foods} />
    </>
  );
}

function SearchBar() {
  const [query, setQuery] = useState('');

  function handleChange(e) {
    setQuery(e.target.value);
  }

  return (
    <label>
      Search:{' '}
      <input
        value={query}
        onChange={handleChange}
      />
    </label>
  );
}

function List({ items }) {
  return (
    <table>
      <tbody>
        {items.map(food => (
          <tr key={food.id}>
            <td>{food.name}</td>
            <td>{food.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

```js src/data.js
export function filterItems(items, query) {
  query = query.toLowerCase();
  return items.filter(item =>
    item.name.split(' ').some(word =>
      word.toLowerCase().startsWith(query)
    )
  );
}

export const foods = [{
  id: 0,
  name: 'Sushi',
  description: 'Sushi is a traditional Japanese dish of prepared vinegared rice'
}, {
  id: 1,
  name: 'Dal',
  description: 'The most common way of preparing dal is in the form of a soup to which onions, tomatoes and various spices may be added'
}, {
  id: 2,
  name: 'Pierogi',
  description: 'Pierogi are filled dumplings made by wrapping unleavened dough around a savoury or sweet filling and cooking in boiling water'
}, {
  id: 3,
  name: 'Shish kebab',
  description: 'Shish kebab is a popular meal of skewered and grilled cubes of meat.'
}, {
  id: 4,
  name: 'Dim sum',
  description: 'Dim sum is a large range of small dishes that Cantonese people traditionally enjoy in restaurants for breakfast and lunch'
}];
```

</Sandpack>

<Solution>

Поднимите состояние `query` в компонент `FilterableList`. Вызовите `filterItems(foods, query)`, чтобы получить отфильтрованный список, и передайте его в `List`. Теперь изменение запроса отражается в списке:

<Sandpack>

```js
import { useState } from 'react';
import { foods, filterItems } from './data.js';

export default function FilterableList() {
  const [query, setQuery] = useState('');
  const results = filterItems(foods, query);

  function handleChange(e) {
    setQuery(e.target.value);
  }

  return (
    <>
      <SearchBar
        query={query}
        onChange={handleChange}
      />
      <hr />
      <List items={results} />
    </>
  );
}

function SearchBar({ query, onChange }) {
  return (
    <label>
      Search:{' '}
      <input
        value={query}
        onChange={onChange}
      />
    </label>
  );
}

function List({ items }) {
  return (
    <table>
      <tbody>
        {items.map(food => (
          <tr key={food.id}>
            <td>{food.name}</td>
            <td>{food.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

```js src/data.js
export function filterItems(items, query) {
  query = query.toLowerCase();
  return items.filter(item =>
    item.name.split(' ').some(word =>
      word.toLowerCase().startsWith(query)
    )
  );
}

export const foods = [{
  id: 0,
  name: 'Sushi',
  description: 'Sushi is a traditional Japanese dish of prepared vinegared rice'
}, {
  id: 1,
  name: 'Dal',
  description: 'The most common way of preparing dal is in the form of a soup to which onions, tomatoes and various spices may be added'
}, {
  id: 2,
  name: 'Pierogi',
  description: 'Pierogi are filled dumplings made by wrapping unleavened dough around a savoury or sweet filling and cooking in boiling water'
}, {
  id: 3,
  name: 'Shish kebab',
  description: 'Shish kebab is a popular meal of skewered and grilled cubes of meat.'
}, {
  id: 4,
  name: 'Dim sum',
  description: 'Dim sum is a large range of small dishes that Cantonese people traditionally enjoy in restaurants for breakfast and lunch'
}];
```

</Sandpack>

</Solution>

</Challenges>
