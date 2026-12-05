---
title: Глубокая передача данных с помощью контекста
---

<Intro>

Обычно родительский компонент передаёт информацию дочернему через пропсы. Но передача пропсов становится многословной и неудобной, если нужно провести их через множество промежуточных компонентов или если одни и те же данные нужны многим компонентам приложения. *Контекст* позволяет родительскому компоненту сделать данные доступными любому компоненту в дереве ниже — независимо от глубины, — не передавая их явно через пропсы.

</Intro>

<YouWillLearn>

- Что такое «передача пропсов по цепочке»
- Как заменить повторяющуюся передачу пропсов контекстом
- Типичные случаи использования контекста
- Типичные альтернативы контексту

</YouWillLearn>

## Проблема передачи пропсов {/*the-problem-with-passing-props*/}

[Передавать пропсы](/learn/passing-props-to-a-component) — отличный способ явно направлять данные по дереву интерфейса к компонентам, которые их используют.

Но передача пропсов становится многословной и неудобной, если пропс нужно провести глубоко по дереву или если он нужен многим компонентам. Ближайший общий предок может находиться далеко от компонентов, которым нужны данные, а [поднятие состояния](/learn/sharing-state-between-components) так высоко может привести к проблеме, называемой «передачей пропсов по цепочке».

<DiagramGroup>

<Diagram name="passing_data_lifting_state" height={160} width={608} captionPosition="top" alt="Дерево из трёх компонентов. Родитель содержит выделенное фиолетовым облачко, обозначающее значение. Значение передаётся обоим дочерним компонентам, также выделенным фиолетовым." >

Поднятие состояния

</Diagram>
<Diagram name="passing_data_prop_drilling" height={430} width={608} captionPosition="top" alt="Дерево из десяти узлов, у каждого не более двух дочерних узлов. В корневом узле находится выделенное фиолетовым облачко, обозначающее значение. Значение передаётся через двух дочерних узлов: каждый передаёт его дальше, но сам не содержит. Левый дочерний узел передаёт значение двум дочерним узлам, выделенным фиолетовым. Правый дочерний узел корня передаёт значение одному из своих дочерних узлов — правому, выделенному фиолетовым. Этот узел передаёт значение своему единственному дочернему узлу, а тот — обоим своим дочерним узлам, выделенным фиолетовым.">

Передача пропсов по цепочке

</Diagram>

</DiagramGroup>

Разве не было бы здорово «телепортировать» данные к нужным компонентам дерева без передачи пропсов? С помощью контекста React это возможно!

## Контекст: альтернатива передаче пропсов {/*context-an-alternative-to-passing-props*/}

Контекст позволяет родительскому компоненту предоставить данные всему дереву ниже. У контекста много применений. Рассмотрим один пример. Пусть компонент `Heading` принимает значение `level`, задающее размер заголовка:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Heading level={2}>Heading</Heading>
      <Heading level={3}>Sub-heading</Heading>
      <Heading level={4}>Sub-sub-heading</Heading>
      <Heading level={5}>Sub-sub-sub-heading</Heading>
      <Heading level={6}>Sub-sub-sub-sub-heading</Heading>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Предположим, вы хотите, чтобы все заголовки внутри одной секции `Section` имели одинаковый размер:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Section>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Section>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Section>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Сейчас вы отдельно передаёте пропс `level` каждому `<Heading>`:

```js
<Section>
  <Heading level={3}>About</Heading>
  <Heading level={3}>Photos</Heading>
  <Heading level={3}>Videos</Heading>
</Section>
```

Было бы удобно передать пропс `level` компоненту `<Section>`, а у `<Heading>` его убрать. Тогда можно было бы гарантировать, что все заголовки одной секции имеют одинаковый размер:

```js
<Section level={3}>
  <Heading>About</Heading>
  <Heading>Photos</Heading>
  <Heading>Videos</Heading>
</Section>
```

Но как компонент `<Heading>` узнает уровень ближайшего к нему `<Section>`? **Для этого дочернему компоненту нужен способ «запросить» данные у предка в дереве.**

Одними пропсами этого не добиться. Здесь и пригодится контекст. Нужно выполнить три шага:

1. **Создать** контекст. (Можно назвать его `LevelContext`, поскольку он хранит уровень заголовка.)
2. **Использовать** контекст в компоненте, которому нужны данные. (`Heading` будет использовать `LevelContext`.)
3. **Предоставить** контекст из компонента, задающего данные. (`Section` предоставит `LevelContext`.)

Контекст позволяет родителю — даже далёкому! — предоставить данные всему дереву внутри него.

<DiagramGroup>

<Diagram name="passing_data_context_close" height={160} width={608} captionPosition="top" alt="Дерево из трёх компонентов. Родитель содержит оранжевое облачко со значением, которое напрямую проецируется на обоих дочерних потомков; они тоже выделены оранжевым." >

Контекст в близких дочерних компонентах

</Diagram>

<Diagram name="passing_data_context_far" height={430} width={608} captionPosition="top" alt="Дерево из десяти узлов, у каждого не более двух дочерних узлов. В корневом родительском узле находится оранжевое облачко со значением. Значение напрямую проецируется на четыре конечных узла и один промежуточный узел дерева, выделенные оранжевым. Остальные промежуточные узлы не выделены.">

Контекст в удалённых дочерних компонентах

</Diagram>

</DiagramGroup>

### Шаг 1. Создайте контекст {/*step-1-create-the-context*/}

Сначала создайте контекст. Его нужно **экспортировать из файла**, чтобы компоненты могли его использовать:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Section>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Section>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Section>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js active
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Единственный аргумент `createContext` — значение _по умолчанию_. Здесь `1` означает самый высокий уровень заголовка, но можно передать значение любого типа, в том числе объект. На следующем шаге станет понятно, зачем нужно значение по умолчанию.

### Шаг 2. Используйте контекст {/*step-2-use-the-context*/}

Импортируйте из React хук `useContext` и свой контекст:

```js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';
```

Сейчас компонент `Heading` получает значение `level` из пропсов:

```js
export default function Heading({ level, children }) {
  // ...
}
```

Вместо этого удалите пропс `level` и прочитайте значение из только что импортированного контекста `LevelContext`:

```js {2}
export default function Heading({ children }) {
  const level = useContext(LevelContext);
  // ...
}
```

`useContext` — это хук. Как и `useState` и `useReducer`, его можно вызывать только непосредственно внутри компонента React (не внутри циклов или условий). **Вызов `useContext` сообщает React, что компоненту `Heading` нужно прочитать `LevelContext`.**

Теперь компонент `Heading` не принимает пропс `level`, поэтому больше не нужно передавать пропс level компоненту `Heading` в JSX вот так:

```js
<Section>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
</Section>
```

Измените JSX, чтобы вместо этого его получал `Section`:

```jsx
<Section level={4}>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
</Section>
```

Напомним, вот разметка, которую вы пытались настроить:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section level={1}>
      <Heading>Title</Heading>
      <Section level={2}>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section level={3}>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section level={4}>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Обратите внимание: пример пока работает не совсем правильно! Все заголовки имеют одинаковый размер, потому что **вы используете контекст, но пока не предоставили его.** React не знает, откуда его брать!

Если не предоставить контекст, React использует значение по умолчанию, указанное на предыдущем шаге. В этом примере аргументом `createContext` было значение `1`, поэтому `useContext(LevelContext)` возвращает `1` и задаёт всем заголовкам тег `<h1>`. Исправим это: пусть каждая секция `Section` предоставляет свой контекст.

### Шаг 3. Предоставьте контекст {/*step-3-provide-the-context*/}

Сейчас компонент `Section` отображает своих дочерних элементов:

```js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

**Оберните их провайдером контекста**, чтобы предоставить им `LevelContext`:

```js {1,6,8}
import { LevelContext } from './LevelContext.js';

export default function Section({ level, children }) {
  return (
    <section className="section">
      <LevelContext value={level}>
        {children}
      </LevelContext>
    </section>
  );
}
```

Так React получает указание: «Если какой-либо компонент внутри этого `<Section>` запросит `LevelContext`, передай ему это значение `level`». Компонент использует значение ближайшего к нему `<LevelContext>` в дереве интерфейса.

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section level={1}>
      <Heading>Title</Heading>
      <Section level={2}>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section level={3}>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section level={4}>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
import { LevelContext } from './LevelContext.js';

export default function Section({ level, children }) {
  return (
    <section className="section">
      <LevelContext value={level}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Результат такой же, как в исходном коде, но вам не пришлось передавать пропс `level` каждому компоненту `Heading`! Вместо этого компонент «определяет» значение `level` заголовка, обращаясь к ближайшему предку `Section`:

1. Вы передаёте пропс `level` компоненту `<Section>`.
2. `Section` оборачивает дочерние элементы в `<LevelContext value={level}>`.
3. `Heading` запрашивает ближайшее значение `LevelContext` выше по дереву с помощью `useContext(LevelContext)`.

## Использование и предоставление контекста в одном компоненте {/*using-and-providing-context-from-the-same-component*/}

Пока что уровень каждой секции всё ещё нужно задавать вручную:

```js
export default function Page() {
  return (
    <Section level={1}>
      ...
      <Section level={2}>
        ...
        <Section level={3}>
          ...
```

Поскольку контекст позволяет читать данные из компонента выше, каждая секция `Section` может получить `level` от родительской секции `Section` и автоматически передать вниз `level + 1`. Вот как это сделать:

```js src/Section.js {5,8}
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children }) {
  const level = useContext(LevelContext);
  return (
    <section className="section">
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

После этого пропс `level` не нужно передавать ни компоненту `<Section>`, ни компоненту `<Heading>`:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading>Title</Heading>
      <Section>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children }) {
  const level = useContext(LevelContext);
  return (
    <section className="section">
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 0:
      throw Error('Heading must be inside a Section!');
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(0);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

Теперь `Heading` и `Section` читают `LevelContext`, чтобы определить свою «глубину». А `Section` оборачивает дочерние элементы в `LevelContext`, указывая, что всё внутри находится на уровень «глубже».

<Note>

В этом примере используются уровни заголовков: на них наглядно видно, как вложенные компоненты могут переопределять контекст. Но контекст полезен и во многих других случаях. Через него можно передавать любую информацию, нужную всему поддереву: текущую цветовую тему, текущего вошедшего пользователя и так далее.

</Note>

## Контекст проходит через промежуточные компоненты {/*context-passes-through-intermediate-components*/}

Между компонентом, предоставляющим контекст, и компонентом, использующим его, можно вставить сколько угодно других компонентов. Это могут быть как встроенные компоненты, например `<div>`, так и созданные вами.

В этом примере один и тот же компонент `Post` (с пунктирной рамкой) отображается на двух разных уровнях вложенности. Обратите внимание: вложенный в него `<Heading>` автоматически получает уровень от ближайшего `<Section>`:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function ProfilePage() {
  return (
    <Section>
      <Heading>My Profile</Heading>
      <Post
        title="Hello traveller!"
        body="Read about my adventures."
      />
      <AllPosts />
    </Section>
  );
}

function AllPosts() {
  return (
    <Section>
      <Heading>Posts</Heading>
      <RecentPosts />
    </Section>
  );
}

function RecentPosts() {
  return (
    <Section>
      <Heading>Recent Posts</Heading>
      <Post
        title="Flavors of Lisbon"
        body="...those pastéis de nata!"
      />
      <Post
        title="Buenos Aires in the rhythm of tango"
        body="I loved it!"
      />
    </Section>
  );
}

function Post({ title, body }) {
  return (
    <Section isFancy={true}>
      <Heading>
        {title}
      </Heading>
      <p><i>{body}</i></p>
    </Section>
  );
}
```

```js src/Section.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children, isFancy }) {
  const level = useContext(LevelContext);
  return (
    <section className={
      'section ' +
      (isFancy ? 'fancy' : '')
    }>
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 0:
      throw Error('Heading must be inside a Section!');
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(0);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}

.fancy {
  border: 4px dashed pink;
}
```

</Sandpack>

Чтобы это работало, не пришлось ничего специально делать. `Section` задаёт контекст для дерева внутри себя, поэтому компонент `<Heading>` можно разместить где угодно — его размер будет правильным. Попробуйте в песочнице выше!

**Контекст позволяет писать компоненты, которые «подстраиваются под окружение» и отображаются по-разному в зависимости от того, _где_ (или, другими словами, _в каком контексте_) они рендерятся.**

Работа контекста может напомнить [наследование CSS-свойств.](https://developer.mozilla.org/en-US/docs/Web/CSS/inheritance) В CSS можно задать `color: blue` для `<div>`, и все находящиеся внутри узлы DOM, независимо от глубины, унаследуют этот цвет, если какой-нибудь промежуточный узел не переопределит его значением `color: green`. Аналогично в React единственный способ переопределить контекст, полученный сверху, — обернуть дочерние элементы провайдером контекста с другим значением.

В CSS разные свойства, например `color` и `background-color`, не переопределяют друг друга. Можно задать всем `<div>` значение `color`, равное red, не меняя `background-color`. Так же и **разные контексты React не переопределяют друг друга.** Каждый контекст, созданный вызовом `createContext()`, полностью независим от остальных и связывает компоненты, которые используют и предоставляют *именно этот* контекст. Компонент может без проблем использовать или предоставлять несколько разных контекстов.

## Прежде чем использовать контекст {/*before-you-use-context*/}

Контекст очень заманчиво использовать! Но из-за этого им легко злоупотребить. **Не стоит помещать данные в контекст только потому, что их нужно передать через несколько уровней пропсов.**

Прежде чем использовать контекст, рассмотрите несколько альтернатив:

1. **Сначала попробуйте [передавать пропсы.](/learn/passing-props-to-a-component)** Если компоненты не тривиальны, передать дюжину пропсов через дюжину компонентов — вполне обычная ситуация. Это может казаться утомительным, зато сразу понятно, какие компоненты используют какие данные! Тот, кто будет сопровождать ваш код, оценит явный поток данных через пропсы.
2. **Выделите компоненты и [передавайте им JSX через `children`](/learn/passing-props-to-a-component#passing-jsx-as-children).** Если данные проходят через несколько промежуточных компонентов, которые сами их не используют, а только передают дальше, возможно, вы забыли выделить компоненты по пути. Например, вы можете передавать пропсы с данными вроде `posts` визуальным компонентам, которые напрямую их не используют, например `<Layout posts={posts} />`. Вместо этого сделайте так, чтобы `Layout` принимал `children`, и отображайте `<Layout><Posts posts={posts} /></Layout>`. Так между компонентом, задающим данные, и компонентом, которому они нужны, будет меньше уровней.

Если ни один из этих подходов вам не подходит, рассмотрите контекст.

## Случаи использования контекста {/*use-cases-for-context*/}

* **Темы оформления.** Если приложение позволяет пользователю менять внешний вид (например, включать тёмный режим), можно разместить провайдер контекста в корне приложения и использовать этот контекст в компонентах, которым нужно менять оформление.
* **Текущая учётная запись.** Многим компонентам может понадобиться знать, какой пользователь вошёл в систему. Контекст позволяет удобно читать это значение в любой части дерева. Некоторые приложения позволяют одновременно работать с несколькими учётными записями (например, оставлять комментарий от имени другого пользователя). В таком случае часть интерфейса удобно обернуть вложенным провайдером с другим значением текущей учётной записи.
* **Маршрутизация.** Большинство решений для маршрутизации используют контекст для хранения текущего маршрута. Благодаря этому каждая ссылка «знает», активна она или нет. Если вы создаёте собственный маршрутизатор, возможно, вам тоже пригодится такой подход.
* **Управление состоянием.** По мере роста приложения в верхней части дерева может накопиться много состояния. Многие удалённые компоненты ниже захотят его менять. Для управления сложным состоянием и передачи его удалённым компонентам без лишних усилий часто [используют редьюсер вместе с контекстом](/learn/scaling-up-with-reducer-and-context).

Контекст подходит не только для статических значений. Если при следующем рендеринге передать другое значение, React обновит все расположенные ниже компоненты, которые его читают! Поэтому контекст часто используют вместе с состоянием.

В целом, если одна и та же информация нужна удалённым компонентам в разных частях дерева, это хороший признак того, что вам поможет контекст.

<Recap>

* Контекст позволяет компоненту предоставить данные всему дереву ниже.
* Чтобы передать данные через контекст:
  1. Создайте и экспортируйте его с помощью `export const MyContext = createContext(defaultValue)`.
  2. Передайте его в хук `useContext(MyContext)`, чтобы прочитать его в любом дочернем компоненте независимо от глубины.
  3. Оберните дочерние элементы в `<MyContext value={...}>`, чтобы предоставить контекст из родительского компонента.
* Контекст проходит через любые промежуточные компоненты.
* Контекст позволяет писать компоненты, которые «подстраиваются под окружение».
* Прежде чем использовать контекст, попробуйте передавать пропсы или JSX через `children`.

</Recap>

<Challenges>

#### Замените передачу пропсов по цепочке контекстом {/*replace-prop-drilling-with-context*/}

В этом примере переключение флажка меняет пропс `imageSize`, передаваемый каждому `<PlaceImage>`. Состояние флажка хранится в корневом компоненте `App`, но каждому `<PlaceImage>` нужно знать его значение.

Сейчас `App` передаёт `imageSize` компоненту `List`, тот передаёт его каждому `Place`, а тот — компоненту `PlaceImage`. Удалите пропс `imageSize` и передавайте его из компонента `App` прямо в `PlaceImage`.

Контекст можно объявить в `Context.js`.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { places } from './data.js';
import { getImageUrl } from './utils.js';

export default function App() {
  const [isLarge, setIsLarge] = useState(false);
  const imageSize = isLarge ? 150 : 100;
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isLarge}
          onChange={e => {
            setIsLarge(e.target.checked);
          }}
        />
        Use large images
      </label>
      <hr />
      <List imageSize={imageSize} />
    </>
  )
}

function List({ imageSize }) {
  const listItems = places.map(place =>
    <li key={place.id}>
      <Place
        place={place}
        imageSize={imageSize}
      />
    </li>
  );
  return <ul>{listItems}</ul>;
}

function Place({ place, imageSize }) {
  return (
    <>
      <PlaceImage
        place={place}
        imageSize={imageSize}
      />
      <p>
        <b>{place.name}</b>
        {': ' + place.description}
      </p>
    </>
  );
}

function PlaceImage({ place, imageSize }) {
  return (
    <img
      src={getImageUrl(place)}
      alt={place.name}
      width={imageSize}
      height={imageSize}
    />
  );
}
```

```js src/Context.js

```

```js src/data.js
export const places = [{
  id: 0,
  name: 'Bo-Kaap in Cape Town, South Africa',
  description: 'The tradition of choosing bright colors for houses began in the late 20th century.',
  imageId: 'K9HVAGH'
}, {
  id: 1,
  name: 'Rainbow Village in Taichung, Taiwan',
  description: 'To save the houses from demolition, Huang Yung-Fu, a local resident, painted all 1,200 of them in 1924.',
  imageId: '9EAYZrt'
}, {
  id: 2,
  name: 'Macromural de Pachuca, Mexico',
  description: 'One of the largest murals in the world covering homes in a hillside neighborhood.',
  imageId: 'DgXHVwu'
}, {
  id: 3,
  name: 'Selarón Staircase in Rio de Janeiro, Brazil',
  description: 'This landmark was created by Jorge Selarón, a Chilean-born artist, as a "tribute to the Brazilian people."',
  imageId: 'aeO3rpI'
}, {
  id: 4,
  name: 'Burano, Italy',
  description: 'The houses are painted following a specific color system dating back to 16th century.',
  imageId: 'kxsph5C'
}, {
  id: 5,
  name: 'Chefchaouen, Marocco',
  description: 'There are a few theories on why the houses are painted blue, including that the color repels mosquitos or that it symbolizes sky and heaven.',
  imageId: 'rTqKo46'
}, {
  id: 6,
  name: 'Gamcheon Culture Village in Busan, South Korea',
  description: 'In 2009, the village was converted into a cultural hub by painting the houses and featuring exhibitions and art installations.',
  imageId: 'ZfQOOzf'
}];
```

```js src/utils.js
export function getImageUrl(place) {
  return (
    'https://react.dev/images/docs/scientists/' +
    place.imageId +
    'l.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
```

</Sandpack>

<Solution>

Удалите пропс `imageSize` из всех компонентов.

Создайте и экспортируйте `ImageSizeContext` из `Context.js`. Затем оберните List в `<ImageSizeContext value={imageSize}>`, чтобы передать значение вниз, и прочитайте его в `PlaceImage` с помощью `useContext(ImageSizeContext)`:

<Sandpack>

```js src/App.js
import { useState, useContext } from 'react';
import { places } from './data.js';
import { getImageUrl } from './utils.js';
import { ImageSizeContext } from './Context.js';

export default function App() {
  const [isLarge, setIsLarge] = useState(false);
  const imageSize = isLarge ? 150 : 100;
  return (
    <ImageSizeContext
      value={imageSize}
    >
      <label>
        <input
          type="checkbox"
          checked={isLarge}
          onChange={e => {
            setIsLarge(e.target.checked);
          }}
        />
        Use large images
      </label>
      <hr />
      <List />
    </ImageSizeContext>
  )
}

function List() {
  const listItems = places.map(place =>
    <li key={place.id}>
      <Place place={place} />
    </li>
  );
  return <ul>{listItems}</ul>;
}

function Place({ place }) {
  return (
    <>
      <PlaceImage place={place} />
      <p>
        <b>{place.name}</b>
        {': ' + place.description}
      </p>
    </>
  );
}

function PlaceImage({ place }) {
  const imageSize = useContext(ImageSizeContext);
  return (
    <img
      src={getImageUrl(place)}
      alt={place.name}
      width={imageSize}
      height={imageSize}
    />
  );
}
```

```js src/Context.js
import { createContext } from 'react';

export const ImageSizeContext = createContext(500);
```

```js src/data.js
export const places = [{
  id: 0,
  name: 'Bo-Kaap in Cape Town, South Africa',
  description: 'The tradition of choosing bright colors for houses began in the late 20th century.',
  imageId: 'K9HVAGH'
}, {
  id: 1,
  name: 'Rainbow Village in Taichung, Taiwan',
  description: 'To save the houses from demolition, Huang Yung-Fu, a local resident, painted all 1,200 of them in 1924.',
  imageId: '9EAYZrt'
}, {
  id: 2,
  name: 'Macromural de Pachuca, Mexico',
  description: 'One of the largest murals in the world covering homes in a hillside neighborhood.',
  imageId: 'DgXHVwu'
}, {
  id: 3,
  name: 'Selarón Staircase in Rio de Janeiro, Brazil',
  description: 'This landmark was created by Jorge Selarón, a Chilean-born artist, as a "tribute to the Brazilian people".',
  imageId: 'aeO3rpI'
}, {
  id: 4,
  name: 'Burano, Italy',
  description: 'The houses are painted following a specific color system dating back to 16th century.',
  imageId: 'kxsph5C'
}, {
  id: 5,
  name: 'Chefchaouen, Marocco',
  description: 'There are a few theories on why the houses are painted blue, including that the color repels mosquitos or that it symbolizes sky and heaven.',
  imageId: 'rTqKo46'
}, {
  id: 6,
  name: 'Gamcheon Culture Village in Busan, South Korea',
  description: 'In 2009, the village was converted into a cultural hub by painting the houses and featuring exhibitions and art installations.',
  imageId: 'ZfQOOzf'
}];
```

```js src/utils.js
export function getImageUrl(place) {
  return (
    'https://react.dev/images/docs/scientists/' +
    place.imageId +
    'l.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
```

</Sandpack>

Обратите внимание: промежуточным компонентам больше не нужно передавать `imageSize`.

</Solution>

</Challenges>
