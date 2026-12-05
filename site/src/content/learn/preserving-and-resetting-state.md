---
title: Сохранение и сброс состояния
---

<Intro>

Состояние компонентов изолировано друг от друга. React отслеживает, какому компоненту принадлежит состояние, по его месту в дереве интерфейса. Вы можете управлять тем, когда сохранять состояние, а когда сбрасывать его между повторными рендерингами.

</Intro>

<YouWillLearn>

* Когда React сохраняет состояние, а когда сбрасывает его
* Как заставить React сбросить состояние компонента
* Как ключи и типы влияют на сохранение состояния

</YouWillLearn>

## Состояние привязано к позиции в дереве рендеринга {/*state-is-tied-to-a-position-in-the-tree*/}

React строит [деревья рендеринга](/learn/understanding-your-ui-as-a-tree#the-render-tree) на основе структуры компонентов в интерфейсе.

Когда компоненту задают состояние, может показаться, что оно «живет» внутри компонента. На самом деле состояние хранится в React. React связывает каждое хранимое состояние с нужным компонентом по тому, где этот компонент расположен в дереве рендеринга.

Здесь есть только один JSX-тег `<Counter />`, но он отображается в двух разных позициях:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const counter = <Counter />;
  return (
    <div>
      {counter}
      {counter}
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

Вот как это выглядит в виде дерева:

<DiagramGroup>

<Diagram name="preserving_state_tree" height={248} width={395} alt="Схема дерева компонентов React. Корневой узел называется 'div' и имеет двух потомков. Каждый потомок называется 'Counter' и содержит пузырёк состояния 'count' со значением 0.">

Дерево React

</Diagram>

</DiagramGroup>

**Это два отдельных счётчика, потому что каждый отображается в своей позиции дерева.** Обычно для работы с React не нужно думать о таких позициях, но понимание этого принципа может пригодиться.

В React у каждого отображаемого на экране компонента полностью изолированное состояние. Например, если отобразить рядом два компонента `Counter`, у каждого будут собственные независимые состояния `score` и `hover`.

Попробуйте нажать оба счётчика и обратите внимание, что они не влияют друг на друга:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  return (
    <div>
      <Counter />
      <Counter />
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

Как видите, при обновлении одного счётчика обновляется только состояние соответствующего компонента:

<DiagramGroup>

<Diagram name="preserving_state_increment" height={248} width={441} alt="Схема дерева компонентов React. Корневой узел называется 'div' и имеет двух потомков. Левый потомок называется 'Counter' и содержит пузырёк состояния 'count' со значением 0. Правый потомок называется 'Counter' и содержит пузырёк состояния 'count' со значением 1. Пузырёк состояния правого потомка выделен жёлтым, показывая, что его значение обновилось.">

Обновление состояния

</Diagram>

</DiagramGroup>

React сохраняет состояние, пока вы отображаете тот же компонент в той же позиции дерева. Чтобы убедиться в этом, увеличьте оба счётчика, снимите флажок «Render the second counter», чтобы удалить второй компонент, а затем снова установите его:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [showB, setShowB] = useState(true);
  return (
    <div>
      <Counter />
      {showB && <Counter />}
      <label>
        <input
          type="checkbox"
          checked={showB}
          onChange={e => {
            setShowB(e.target.checked)
          }}
        />
        Render the second counter
      </label>
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

Обратите внимание: как только вы перестаёте отображать второй счётчик, его состояние полностью исчезает. Это происходит потому, что при удалении компонента React уничтожает и его состояние.

<DiagramGroup>

<Diagram name="preserving_state_remove_component" height={253} width={422} alt="Схема дерева компонентов React. Корневой узел называется 'div' и имеет двух потомков. Левый потомок называется 'Counter' и содержит пузырёк состояния 'count' со значением 0. Правый потомок отсутствует; вместо него изображён жёлтый клуб дыма, обозначающий удалённый из дерева компонент.">

Удаление компонента

</Diagram>

</DiagramGroup>

Когда вы устанавливаете флажок «Render the second counter», второй `Counter` и его состояние (`score = 0`) создаются заново и добавляются в DOM.

<DiagramGroup>

<Diagram name="preserving_state_add_component" height={258} width={500} alt="Схема дерева компонентов React. Корневой узел называется 'div' и имеет двух потомков. Левый потомок называется 'Counter' и содержит пузырёк состояния 'count' со значением 0. Правый потомок также называется 'Counter' и содержит пузырёк состояния 'count' со значением 0. Весь правый узел выделен жёлтым, показывая, что он только что добавлен в дерево.">

Добавление компонента

</Diagram>

</DiagramGroup>

**React сохраняет состояние компонента, пока тот отображается в своей позиции дерева интерфейса.** Если компонент удалён или в той же позиции отображается другой компонент, React отбрасывает его состояние.

## Один и тот же компонент в одной позиции сохраняет состояние {/*same-component-at-the-same-position-preserves-state*/}

В этом примере есть два разных тега `<Counter />`:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  return (
    <div>
      {isFancy ? (
        <Counter isFancy={true} />
      ) : (
        <Counter isFancy={false} />
      )}
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

При установке или снятии флажка состояние счётчика не сбрасывается. Независимо от того, равно ли `isFancy` значению `true` или `false`, первым потомком `div`, который возвращает корневой компонент `App`, всегда остаётся `<Counter />`:

<DiagramGroup>

<Diagram name="preserving_state_same_component" height={461} width={600} alt="Схема из двух частей, соединённых стрелкой перехода. В каждой части родительский компонент 'App' содержит пузырёк состояния isFancy. У него один потомок 'div', от которого идёт проп isFancy (выделен фиолетовым) к единственному потомку. Последний потомок называется 'Counter' и содержит состояние count со значением 3 на обеих схемах. Слева ничто не выделено, состояние isFancy родителя равно false. Справа состояние isFancy родителя изменилось на true и выделено жёлтым; пузырёк пропсов ниже тоже выделен, его значение isFancy также изменилось на true.">

Обновление состояния `App` не сбрасывает состояние `Counter`, потому что `Counter` остаётся в той же позиции

</Diagram>

</DiagramGroup>

Это тот же компонент в той же позиции, поэтому с точки зрения React это тот же счётчик.

<Pitfall>

Помните: **для React важна позиция в дереве интерфейса, а не в JSX-разметке!** В этом компоненте есть два оператора `return` с разными JSX-тегами `<Counter />` внутри и снаружи `if`:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  if (isFancy) {
    return (
      <div>
        <Counter isFancy={true} />
        <label>
          <input
            type="checkbox"
            checked={isFancy}
            onChange={e => {
              setIsFancy(e.target.checked)
            }}
          />
          Use fancy styling
        </label>
      </div>
    );
  }
  return (
    <div>
      <Counter isFancy={false} />
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

Можно ожидать, что при установке флажка состояние сбросится, но этого не происходит. Причина в том, что **оба тега `<Counter />` отображаются в одной и той же позиции.** React не знает, где именно в функции вы разместили условия. Он «видит» только возвращаемое вами дерево.

В обоих случаях компонент `App` возвращает `<div>` с `<Counter />` в качестве первого потомка. Для React у этих двух счётчиков один «адрес»: первый потомок первого потомка корневого узла. Так React сопоставляет их между предыдущим и следующим рендерингами независимо от устройства вашей логики.

</Pitfall>

## Другой компонент в той же позиции сбрасывает состояние {/*different-components-at-the-same-position-reset-state*/}

В этом примере установка флажка заменяет `<Counter>` на `<p>`:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isPaused, setIsPaused] = useState(false);
  return (
    <div>
      {isPaused ? (
        <p>See you later!</p>
      ) : (
        <Counter />
      )}
      <label>
        <input
          type="checkbox"
          checked={isPaused}
          onChange={e => {
            setIsPaused(e.target.checked)
          }}
        />
        Take a break
      </label>
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

Здесь вы переключаетесь между *разными* типами компонентов в одной позиции. Изначально первым потомком `<div>` был `Counter`. Но когда вместо него появился `p`, React удалил `Counter` из дерева интерфейса и уничтожил его состояние.

<DiagramGroup>

<Diagram name="preserving_state_diff_pt1" height={290} width={753} alt="Схема из трёх частей, соединённых стрелками перехода. В первой части компонент React 'div' имеет единственного потомка 'Counter' с пузырьком состояния 'count' со значением 3. В средней части тот же родитель 'div', но его дочерний компонент удалён, что обозначает жёлтое облако дыма. В третьей части у того же родителя 'div' появился новый потомок 'p', выделенный жёлтым.">

При замене `Counter` на `p` компонент `Counter` удаляется, а `p` добавляется

</Diagram>

</DiagramGroup>

<DiagramGroup>

<Diagram name="preserving_state_diff_pt2" height={290} width={753} alt="Схема из трёх частей, соединённых стрелками перехода. В первой части показан компонент 'p'. В средней части у того же родителя 'div' дочерний компонент удалён, что обозначает жёлтое облако дыма. В третьей части у того же родителя 'div' появился новый потомок 'Counter' с пузырьком состояния 'count' со значением 0, выделенный жёлтым.">

При обратном переключении `p` удаляется, а `Counter` добавляется

</Diagram>

</DiagramGroup>

Кроме того, **при отображении другого компонента в той же позиции сбрасывается состояние всего его поддерева.** Чтобы увидеть, как это работает, увеличьте счётчик, а затем установите флажок:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  return (
    <div>
      {isFancy ? (
        <div>
          <Counter isFancy={true} />
        </div>
      ) : (
        <section>
          <Counter isFancy={false} />
        </section>
      )}
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

Состояние счётчика сбросится при нажатии на флажок. Хотя вы по-прежнему отображаете `Counter`, первый потомок `div` меняется с `section` на `div`. Когда дочерний элемент `section` был удалён из DOM, было уничтожено и всё дерево ниже него, включая `Counter` и его состояние.

<DiagramGroup>

<Diagram name="preserving_state_diff_same_pt1" height={350} width={794} alt="Схема из трёх частей, соединённых стрелками перехода. В первой части компонент React 'div' имеет единственного потомка 'section', у которого единственный потомок 'Counter' с пузырьком состояния 'count' со значением 3. В средней части у того же родителя 'div' дочерние компоненты удалены, что обозначает жёлтое облако дыма. В третьей части у 'div' появился новый потомок 'div', выделенный жёлтым, а внутри него новый 'Counter' с пузырьком состояния 'count' со значением 0; все они выделены жёлтым.">

При замене `section` на `div` элемент `section` удаляется, а новый `div` добавляется

</Diagram>

</DiagramGroup>

<DiagramGroup>

<Diagram name="preserving_state_diff_same_pt2" height={350} width={794} alt="Схема из трёх частей, соединённых стрелками перехода. В первой части компонент React 'div' имеет единственного потомка 'div', у которого единственный потомок 'Counter' с пузырьком состояния 'count' со значением 0. В средней части у того же родителя 'div' дочерние компоненты удалены, что обозначает жёлтое облако дыма. В третьей части у 'div' появился новый потомок 'section', выделенный жёлтым, а внутри него новый 'Counter' с пузырьком состояния 'count' со значением 0; все они выделены жёлтым.">

При обратном переключении `div` удаляется и добавляется новый `section`

</Diagram>

</DiagramGroup>

Общее правило: **если вы хотите сохранять состояние между повторными рендерингами, структура дерева должна «совпадать» от одного рендеринга к следующему.** Если структура меняется, состояние уничтожается, потому что React удаляет компонент из дерева вместе с его состоянием.

<Pitfall>

Поэтому не следует объявлять функции компонентов внутри других функций компонентов.

Здесь функция компонента `MyTextField` объявлена *внутри* `MyComponent`:

<Sandpack>

```js {expectedErrors: {'react-compiler': [7]}}
import { useState } from 'react';

export default function MyComponent() {
  const [counter, setCounter] = useState(0);

  function MyTextField() {
    const [text, setText] = useState('');

    return (
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
    );
  }

  return (
    <>
      <MyTextField />
      <button onClick={() => {
        setCounter(counter + 1)
      }}>Clicked {counter} times</button>
    </>
  );
}
```

</Sandpack>


При каждом нажатии кнопки состояние поля ввода исчезает! Это происходит потому, что при каждом рендеринге `MyComponent` создаётся *другая* функция `MyTextField`. Вы отображаете *другой* компонент в той же позиции, поэтому React сбрасывает всё состояние ниже. Это приводит к ошибкам и проблемам с производительностью. Чтобы избежать этой проблемы, **всегда объявляйте функции компонентов на верхнем уровне и не вкладывайте их определения друг в друга.**

</Pitfall>

## Сброс состояния в той же позиции {/*resetting-state-at-the-same-position*/}

По умолчанию React сохраняет состояние компонента, пока тот остаётся в той же позиции. Обычно это именно то, что нужно, поэтому такое поведение выбрано по умолчанию. Но иногда состояние компонента нужно сбросить. Рассмотрим приложение, в котором два игрока ведут счёт по очереди:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA ? (
        <Counter person="Taylor" />
      ) : (
        <Counter person="Sarah" />
      )}
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

Сейчас при смене игрока счёт сохраняется. Оба `Counter` появляются в одной позиции, поэтому React считает, что это *один и тот же* `Counter`, у которого изменился проп `person`.

Но с точки зрения логики приложения это должны быть два разных счётчика. Они могут появляться в одном месте интерфейса, но один считает очки для Taylor, а другой — для Sarah.

Есть два способа сбросить состояние при переключении между ними:

1. Отображать компоненты в разных позициях.
2. Задать каждому компоненту явную идентичность с помощью `key`.

### Вариант 1. Отображайте компонент в разных позициях {/*option-1-rendering-a-component-in-different-positions*/}

Если эти два `Counter` должны быть независимыми, можно отображать их в двух разных позициях:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA &&
        <Counter person="Taylor" />
      }
      {!isPlayerA &&
        <Counter person="Sarah" />
      }
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

* Изначально `isPlayerA` равно `true`. Поэтому в первой позиции находится состояние `Counter`, а вторая позиция пуста.
* При нажатии кнопки «Next player» первая позиция очищается, а во второй появляется `Counter`.

<DiagramGroup>

<Diagram name="preserving_state_diff_position_p1" height={375} width={504} alt="Дерево компонентов React. Родитель называется 'Scoreboard' и содержит состояние isPlayerA со значением 'true'. Единственный потомок слева называется Counter и содержит состояние 'count' со значением 0. Весь левый потомок выделен жёлтым, показывая, что он добавлен.">

Начальное состояние

</Diagram>

<Diagram name="preserving_state_diff_position_p2" height={375} width={504} alt="Дерево компонентов React. Родитель называется 'Scoreboard' и содержит состояние isPlayerA со значением 'false'. Пузырёк состояния выделен жёлтым, показывая его изменение. Левый потомок заменён жёлтым облаком дыма, означающим, что он удалён; справа появился новый выделенный потомок 'Counter' с состоянием 'count' со значением 0.">

Нажатие «Next»

</Diagram>

<Diagram name="preserving_state_diff_position_p3" height={375} width={504} alt="Дерево компонентов React. Родитель называется 'Scoreboard' и содержит состояние isPlayerA со значением 'true'. Пузырёк состояния выделен жёлтым, показывая его изменение. Слева появился новый выделенный потомок 'Counter' с состоянием 'count' со значением 0. Правый потомок заменён жёлтым облаком дыма, означающим, что он удалён.">

Повторное нажатие «Next»

</Diagram>

</DiagramGroup>

Состояние каждого `Counter` уничтожается при удалении из DOM. Поэтому оно сбрасывается при каждом нажатии кнопки.

Это удобное решение, если в одном месте отображается лишь несколько независимых компонентов. В этом примере их всего два, поэтому отдельно разместить оба в JSX несложно.

### Вариант 2. Сбрасывайте состояние с помощью ключа {/*option-2-resetting-state-with-a-key*/}

Есть и другой, более общий способ сбросить состояние компонента.

Возможно, вы уже видели `key` при [отображении списков](/learn/rendering-lists#keeping-list-items-in-order-with-key). Ключи нужны не только спискам! С их помощью React может различать любые компоненты. По умолчанию React определяет компоненты по их порядку у родителя («первый счётчик», «второй счётчик»). Но ключи позволяют указать React, что это не просто *первый* или *второй* счётчик, а определённый счётчик, например счётчик *Taylor*. Так React сможет распознавать счётчик *Taylor* в любом месте дерева!

В этом примере два `<Counter />` не разделяют состояние, хотя в JSX они находятся на одном месте:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA ? (
        <Counter key="Taylor" person="Taylor" />
      ) : (
        <Counter key="Sarah" person="Sarah" />
      )}
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

При переключении между Taylor и Sarah состояние не сохраняется. Это происходит потому, что **им заданы разные ключи `key`:**

```js
{isPlayerA ? (
  <Counter key="Taylor" person="Taylor" />
) : (
  <Counter key="Sarah" person="Sarah" />
)}
```

Указав `key`, вы сообщаете React, что сам `key` является частью позиции компонента, а не его порядковый номер у родителя. Поэтому, даже если компоненты находятся на одном месте в JSX, React видит два разных счётчика, и они никогда не будут делить состояние. Каждый раз, когда счётчик появляется на экране, его состояние создаётся. Каждый раз, когда он удаляется, его состояние уничтожается. Переключение между ними многократно сбрасывает состояние.

<Note>

Помните: ключи не уникальны глобально. Они указывают позицию только *внутри родителя*.

</Note>

### Сбрасывайте форму с помощью ключа {/*resetting-a-form-with-a-key*/}

Сброс состояния через ключ особенно полезен при работе с формами.

В этом чате компонент `<Chat>` содержит состояние текстового поля:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';

export default function Messenger() {
  const [to, setTo] = useState(contacts[0]);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedContact={to}
        onSelect={contact => setTo(contact)}
      />
      <Chat contact={to} />
    </div>
  )
}

const contacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  selectedContact,
  contacts,
  onSelect
}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact);
            }}>
              {contact.name}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({ contact }) {
  const [text, setText] = useState('');
  return (
    <section className="chat">
      <textarea
        value={text}
        placeholder={'Chat to ' + contact.name}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat, .contact-list {
  float: left;
  margin-bottom: 20px;
}
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li button {
  width: 100px;
  padding: 10px;
  margin-right: 10px;
}
textarea {
  height: 150px;
}
```

</Sandpack>

Введите что-нибудь в поле, а затем нажмите «Alice» или «Bob», чтобы выбрать другого получателя. Вы увидите, что состояние поля сохраняется: `<Chat>` отображается в той же позиции дерева.

**Во многих приложениях это может быть желаемым поведением, но не в чате!** Нельзя допустить, чтобы из-за случайного щелчка пользователь отправил другому человеку уже набранное сообщение. Исправьте это, добавив `key`:

```js
<Chat key={to.id} contact={to} />
```

Так при выборе другого получателя компонент `Chat` будет создан заново, вместе с любым состоянием в его поддереве. React также заново создаст DOM-элементы вместо повторного использования прежних.

Теперь переключение получателя всегда очищает текстовое поле:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';

export default function Messenger() {
  const [to, setTo] = useState(contacts[0]);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedContact={to}
        onSelect={contact => setTo(contact)}
      />
      <Chat key={to.id} contact={to} />
    </div>
  )
}

const contacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  selectedContact,
  contacts,
  onSelect
}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact);
            }}>
              {contact.name}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({ contact }) {
  const [text, setText] = useState('');
  return (
    <section className="chat">
      <textarea
        value={text}
        placeholder={'Chat to ' + contact.name}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat, .contact-list {
  float: left;
  margin-bottom: 20px;
}
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li button {
  width: 100px;
  padding: 10px;
  margin-right: 10px;
}
textarea {
  height: 150px;
}
```

</Sandpack>

<DeepDive>

#### Сохранение состояния удалённых компонентов {/*preserving-state-for-removed-components*/}

В настоящем чате, вероятно, нужно восстанавливать текст поля, когда пользователь снова выбирает прежнего получателя. Есть несколько способов сохранить состояние компонента, который больше не виден:

- Можно отображать _все_ чаты, а не только текущий, и скрывать остальные с помощью CSS. Чаты не будут удаляться из дерева, и их локальное состояние сохранится. Для простых интерфейсов это отлично работает. Но если скрытые поддеревья велики и содержат много DOM-узлов, приложение может работать очень медленно.
- Можно [поднять состояние выше](/learn/sharing-state-between-components) и хранить незавершённое сообщение для каждого получателя в родительском компоненте. Тогда удаление дочерних компонентов не имеет значения: важная информация остаётся у родителя. Это самое распространённое решение.
- Можно использовать и другой источник данных наряду с состоянием React. Например, черновик сообщения должен сохраниться, даже если пользователь случайно закроет страницу. Для этого компонент `Chat` может инициализировать состояние, прочитав данные из [`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage), и сохранять туда черновики.

Какой бы способ вы ни выбрали, чат _с Alice_ по смыслу отличается от чата _с Bob_, поэтому логично задать дереву `<Chat>` ключ `key` на основе текущего получателя.

</DeepDive>

<Recap>

- React сохраняет состояние, пока один и тот же компонент отображается в одной и той же позиции.
- Состояние не хранится в JSX-тегах. Оно связано с позицией в дереве, куда вы помещаете этот JSX.
- Чтобы принудительно сбросить состояние поддерева, задайте ему другой ключ.
- Не вкладывайте определения компонентов друг в друга: так можно случайно сбросить состояние.

</Recap>

<Challenges>

#### Исправьте исчезающий текст в поле ввода {/*fix-disappearing-input-text*/}

В этом примере после нажатия кнопки появляется сообщение. Но при этом случайно сбрасывается и поле ввода. Почему так происходит? Исправьте пример так, чтобы нажатие кнопки не очищало текст.

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  if (showHint) {
    return (
      <div>
        <p><i>Hint: Your favorite city?</i></p>
        <Form />
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      </div>
    );
  }
  return (
    <div>
      <Form />
      <button onClick={() => {
        setShowHint(true);
      }}>Show hint</button>
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

</Sandpack>

<Solution>

Проблема в том, что `Form` отображается в разных позициях. В ветке `if` он второй потомок `<div>`, а в ветке `else` — первый. Поэтому в каждой позиции меняется тип компонента. В первой позиции вместо `p` появляется `Form`, а во второй вместо `Form` — `button`. React сбрасывает состояние каждый раз, когда тип компонента меняется.

Проще всего объединить ветви так, чтобы `Form` всегда отображался в одной позиции:

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  return (
    <div>
      {showHint &&
        <p><i>Hint: Your favorite city?</i></p>
      }
      <Form />
      {showHint ? (
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      ) : (
        <button onClick={() => {
          setShowHint(true);
        }}>Show hint</button>
      )}
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

</Sandpack>

Технически можно также добавить `null` перед `<Form />` в ветке `else`, чтобы структура совпадала с веткой `if`:

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  if (showHint) {
    return (
      <div>
        <p><i>Hint: Your favorite city?</i></p>
        <Form />
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      </div>
    );
  }
  return (
    <div>
      {null}
      <Form />
      <button onClick={() => {
        setShowHint(true);
      }}>Show hint</button>
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

</Sandpack>

Так `Form` всегда будет вторым потомком, поэтому останется в той же позиции и сохранит состояние. Но этот вариант гораздо менее очевиден, и есть риск, что кто-нибудь удалит этот `null`.

</Solution>

#### Поменяйте местами два поля формы {/*swap-two-form-fields*/}

В этой форме можно ввести имя и фамилию. Флажок управляет тем, какое поле будет первым. Когда вы устанавливаете флажок, поле «Last name» отображается перед полем «First name».

Почти всё работает, но есть ошибка. Если заполнить поле «First name» и установить флажок, текст останется в первом поле, которое теперь называется «Last name». Исправьте пример так, чтобы текст поля ввода *тоже перемещался* при смене порядка.

<Hint>

Похоже, для этих полей позиции у родителя недостаточно. Можно ли подсказать React, как сопоставлять состояние между повторными рендерингами?

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [reverse, setReverse] = useState(false);
  let checkbox = (
    <label>
      <input
        type="checkbox"
        checked={reverse}
        onChange={e => setReverse(e.target.checked)}
      />
      Reverse order
    </label>
  );
  if (reverse) {
    return (
      <>
        <Field label="Last name" />
        <Field label="First name" />
        {checkbox}
      </>
    );
  } else {
    return (
      <>
        <Field label="First name" />
        <Field label="Last name" />
        {checkbox}
      </>
    );
  }
}

function Field({ label }) {
  const [text, setText] = useState('');
  return (
    <label>
      {label}:{' '}
      <input
        type="text"
        value={text}
        placeholder={label}
        onChange={e => setText(e.target.value)}
      />
    </label>
  );
}
```

```css
label { display: block; margin: 10px 0; }
```

</Sandpack>

<Solution>

Задайте `key` обоим компонентам `<Field>` в обеих ветках `if` и `else`. Так React сможет сопоставить правильное состояние каждого `<Field>`, даже если их порядок у родителя изменился:

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [reverse, setReverse] = useState(false);
  let checkbox = (
    <label>
      <input
        type="checkbox"
        checked={reverse}
        onChange={e => setReverse(e.target.checked)}
      />
      Reverse order
    </label>
  );
  if (reverse) {
    return (
      <>
        <Field key="lastName" label="Last name" />
        <Field key="firstName" label="First name" />
        {checkbox}
      </>
    );
  } else {
    return (
      <>
        <Field key="firstName" label="First name" />
        <Field key="lastName" label="Last name" />
        {checkbox}
      </>
    );
  }
}

function Field({ label }) {
  const [text, setText] = useState('');
  return (
    <label>
      {label}:{' '}
      <input
        type="text"
        value={text}
        placeholder={label}
        onChange={e => setText(e.target.value)}
      />
    </label>
  );
}
```

```css
label { display: block; margin: 10px 0; }
```

</Sandpack>

</Solution>

#### Сбрасывайте форму редактирования сведений {/*reset-a-detail-form*/}

Это список контактов, которые можно редактировать. Каждый `Contact` можно открыть для редактирования. Вы можете изменить сведения выбранного контакта и нажать «Save», чтобы сохранить изменения, или «Reset», чтобы отменить их.

При выборе другого контакта (например, Alice) состояние обновляется, но в форме по-прежнему показаны сведения предыдущего контакта. Исправьте пример так, чтобы форма сбрасывалась при смене выбранного контакта.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        initialData={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js
import { useState } from 'react';

export default function EditContact({ initialData, onSave }) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: initialData.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(initialData.name);
        setEmail(initialData.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

<Solution>

Задайте компоненту `EditContact` ключ `key` со значением `key={selectedId}`. Тогда при переключении между контактами форма будет сбрасываться:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        key={selectedId}
        initialData={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js
import { useState } from 'react';

export default function EditContact({ initialData, onSave }) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: initialData.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(initialData.name);
        setEmail(initialData.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

</Solution>

#### Очищайте изображение на время загрузки {/*clear-an-image-while-its-loading*/}

Когда вы нажимаете «Next», браузер начинает загружать следующее изображение. Но поскольку оно отображается в том же теге `<img>`, по умолчанию до завершения загрузки всё ещё видна предыдущая картинка. Если важно, чтобы текст всегда соответствовал изображению, это может быть нежелательно. Измените пример так, чтобы предыдущее изображение исчезало сразу после нажатия «Next».

<Hint>

Можно ли указать React заново создать DOM вместо его повторного использования?

</Hint>

<Sandpack>

```js
import { useState } from 'react';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const hasNext = index < images.length - 1;

  function handleClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  let image = images[index];
  return (
    <>
      <button onClick={handleClick}>
        Next
      </button>
      <h3>
        Image {index + 1} of {images.length}
      </h3>
      <img src={image.src} />
      <p>
        {image.place}
      </p>
    </>
  );
}

let images = [{
  place: 'Penang, Malaysia',
  src: 'https://react.dev/images/docs/scientists/FJeJR8M.jpg'
}, {
  place: 'Lisbon, Portugal',
  src: 'https://react.dev/images/docs/scientists/dB2LRbj.jpg'
}, {
  place: 'Bilbao, Spain',
  src: 'https://react.dev/images/docs/scientists/z08o2TS.jpg'
}, {
  place: 'Valparaíso, Chile',
  src: 'https://react.dev/images/docs/scientists/Y3utgTi.jpg'
}, {
  place: 'Schwyz, Switzerland',
  src: 'https://react.dev/images/docs/scientists/JBbMpWY.jpg'
}, {
  place: 'Prague, Czechia',
  src: 'https://react.dev/images/docs/scientists/QwUKKmF.jpg'
}, {
  place: 'Ljubljana, Slovenia',
  src: 'https://react.dev/images/docs/scientists/3aIiwfm.jpg'
}];
```

```css
img { width: 150px; height: 150px; }
```

</Sandpack>

<Solution>

Можно задать ключ `key` тегу `<img>`. Когда `key` меняется, React заново создаёт DOM-узел `<img>`. При загрузке каждой картинки будет короткая вспышка, поэтому так не стоит поступать со всеми изображениями в приложении. Но этот способ подходит, если нужно всегда показывать изображение, соответствующее тексту.

<Sandpack>

```js
import { useState } from 'react';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const hasNext = index < images.length - 1;

  function handleClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  let image = images[index];
  return (
    <>
      <button onClick={handleClick}>
        Next
      </button>
      <h3>
        Image {index + 1} of {images.length}
      </h3>
      <img key={image.src} src={image.src} />
      <p>
        {image.place}
      </p>
    </>
  );
}

let images = [{
  place: 'Penang, Malaysia',
  src: 'https://react.dev/images/docs/scientists/FJeJR8M.jpg'
}, {
  place: 'Lisbon, Portugal',
  src: 'https://react.dev/images/docs/scientists/dB2LRbj.jpg'
}, {
  place: 'Bilbao, Spain',
  src: 'https://react.dev/images/docs/scientists/z08o2TS.jpg'
}, {
  place: 'Valparaíso, Chile',
  src: 'https://react.dev/images/docs/scientists/Y3utgTi.jpg'
}, {
  place: 'Schwyz, Switzerland',
  src: 'https://react.dev/images/docs/scientists/JBbMpWY.jpg'
}, {
  place: 'Prague, Czechia',
  src: 'https://react.dev/images/docs/scientists/QwUKKmF.jpg'
}, {
  place: 'Ljubljana, Slovenia',
  src: 'https://react.dev/images/docs/scientists/3aIiwfm.jpg'
}];
```

```css
img { width: 150px; height: 150px; }
```

</Sandpack>

</Solution>

#### Исправьте неверно связанное состояние в списке {/*fix-misplaced-state-in-the-list*/}

У каждого компонента `Contact` в этом списке есть состояние, которое определяет, нажимали ли для него «Show email». Нажмите «Show email» для Alice, а затем установите флажок «Show in reverse order». Вы увидите, что теперь раскрыта почта _Taylor_, а почта Alice, которая переместилась вниз списка, скрыта.

Исправьте пример так, чтобы раскрытое состояние было связано с каждым контактом независимо от выбранного порядка.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Contact from './Contact.js';

export default function ContactList() {
  const [reverse, setReverse] = useState(false);

  const displayedContacts = [...contacts];
  if (reverse) {
    displayedContacts.reverse();
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={reverse}
          onChange={e => {
            setReverse(e.target.checked)
          }}
        />{' '}
        Show in reverse order
      </label>
      <ul>
        {displayedContacts.map((contact, i) =>
          <li key={i}>
            <Contact contact={contact} />
          </li>
        )}
      </ul>
    </>
  );
}

const contacts = [
  { id: 0, name: 'Alice', email: 'alice@mail.com' },
  { id: 1, name: 'Bob', email: 'bob@mail.com' },
  { id: 2, name: 'Taylor', email: 'taylor@mail.com' }
];
```

```js src/Contact.js
import { useState } from 'react';

export default function Contact({ contact }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p><b>{contact.name}</b></p>
      {expanded &&
        <p><i>{contact.email}</i></p>
      }
      <button onClick={() => {
        setExpanded(!expanded);
      }}>
        {expanded ? 'Hide' : 'Show'} email
      </button>
    </>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  margin-bottom: 20px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

<Solution>

Проблема в том, что в примере индекс использовался в качестве `key`:

```js
{displayedContacts.map((contact, i) =>
  <li key={i}>
```

Но состояние должно быть связано с _конкретным контактом_.

Эту проблему исправит использование ID контакта в качестве `key`:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Contact from './Contact.js';

export default function ContactList() {
  const [reverse, setReverse] = useState(false);

  const displayedContacts = [...contacts];
  if (reverse) {
    displayedContacts.reverse();
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={reverse}
          onChange={e => {
            setReverse(e.target.checked)
          }}
        />{' '}
        Show in reverse order
      </label>
      <ul>
        {displayedContacts.map(contact =>
          <li key={contact.id}>
            <Contact contact={contact} />
          </li>
        )}
      </ul>
    </>
  );
}

const contacts = [
  { id: 0, name: 'Alice', email: 'alice@mail.com' },
  { id: 1, name: 'Bob', email: 'bob@mail.com' },
  { id: 2, name: 'Taylor', email: 'taylor@mail.com' }
];
```

```js src/Contact.js
import { useState } from 'react';

export default function Contact({ contact }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p><b>{contact.name}</b></p>
      {expanded &&
        <p><i>{contact.email}</i></p>
      }
      <button onClick={() => {
        setExpanded(!expanded);
      }}>
        {expanded ? 'Hide' : 'Show'} email
      </button>
    </>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  margin-bottom: 20px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

Состояние связано с позицией в дереве. `key` позволяет задать именованную позицию вместо того, чтобы полагаться на порядок.

</Solution>

</Challenges>
