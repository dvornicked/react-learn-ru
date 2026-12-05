---
title: Постановка серии обновлений состояния в очередь
---

<Intro>

Установка значения переменной состояния ставит в очередь новый рендеринг. Но иногда перед постановкой следующего рендеринга нужно выполнить над этим значением несколько операций. Для этого полезно понимать, как React объединяет обновления состояния.

</Intro>

<YouWillLearn>

* Что такое «пакетная обработка» и как React с её помощью обрабатывает несколько обновлений состояния
* Как применить несколько обновлений к одной переменной состояния подряд

</YouWillLearn>

## React объединяет обновления состояния в пакет {/*react-batches-state-updates*/}

Можно ожидать, что нажатие кнопки «+3» увеличит счётчик на три, ведь она трижды вызывает `setNumber(number + 1)`:

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 1);
        setNumber(number + 1);
        setNumber(number + 1);
      }}>+3</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

Однако, как вы, возможно, помните из предыдущего раздела, [значения состояния в каждом рендеринге неизменны](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time), поэтому значение `number` внутри обработчика событий первого рендеринга всегда равно `0`, сколько бы раз вы ни вызывали `setNumber(1)`:

```js
setNumber(0 + 1);
setNumber(0 + 1);
setNumber(0 + 1);
```

Но здесь действует ещё один фактор. **React ждёт, пока выполнится *весь* код обработчиков событий, и только потом обрабатывает обновления состояния.** Поэтому повторный рендеринг происходит лишь *после* всех этих вызовов `setNumber()`.

Это похоже на официанта, который принимает заказ в ресторане. Услышав первое блюдо, официант не бежит сразу на кухню! Он даёт вам закончить заказ, внести в него изменения и даже принимает заказы других людей за столом.

<Illustration src="/images/docs/illustrations/i_react-batching.png"  alt="Изящный курсор в ресторане несколько раз делает заказ у React, который выступает в роли официанта. После нескольких вызовов setState() официант записывает последнее названное блюдо как окончательный заказ." />

Так можно обновить несколько переменных состояния — даже в нескольких компонентах — и не запускать слишком много [повторных рендерингов.](/learn/render-and-commit#re-renders-when-state-updates) Но это также означает, что интерфейс обновится только _после_ завершения обработчика событий и всего кода внутри него. Такое поведение называется **пакетной обработкой** и ускоряет работу приложения React. Кроме того, оно избавляет от запутанных «наполовину завершённых» рендерингов, когда обновились лишь некоторые переменные.

**React не объединяет в один пакет несколько *отдельных намеренных событий*, например кликов:** каждый клик обрабатывается отдельно. Можно быть уверенным, что React применяет пакетную обработку только тогда, когда это в целом безопасно. Например, если первый клик отключил форму, второй клик уже не отправит её повторно.

## Несколько раз обновляем одно состояние до следующего рендеринга {/*updating-the-same-state-multiple-times-before-the-next-render*/}

Это редкий случай, но если нужно несколько раз обновить одну переменную состояния до следующего рендеринга, можно передать не *следующее значение состояния* вроде `setNumber(number + 1)`, а *функцию*, которая вычисляет следующее состояние на основе предыдущего в очереди, например `setNumber(n => n + 1)`. Так вы говорите React «выполни действие со значением состояния», а не просто заменяете его.

Попробуйте теперь увеличить счётчик:

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(n => n + 1);
        setNumber(n => n + 1);
        setNumber(n => n + 1);
      }}>+3</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

Здесь `n => n + 1` — **функция обновления**. Когда вы передаёте её функции установки состояния:

1. React ставит эту функцию в очередь, чтобы обработать после выполнения всего остального кода обработчика событий.
2. Во время следующего рендеринга React проходит по очереди и вычисляет окончательное обновлённое состояние.

```js
setNumber(n => n + 1);
setNumber(n => n + 1);
setNumber(n => n + 1);
```

Вот как React обрабатывает эти строки при выполнении обработчика событий:

1. `setNumber(n => n + 1)`: `n => n + 1` — функция. React добавляет её в очередь.
1. `setNumber(n => n + 1)`: `n => n + 1` — функция. React добавляет её в очередь.
1. `setNumber(n => n + 1)`: `n => n + 1` — функция. React добавляет её в очередь.

Когда во время следующего рендеринга вызывается `useState`, React проходит по очереди. Предыдущее состояние `number` было равно `0`, поэтому именно это значение React передаёт как аргумент `n` первой функции обновления. Затем React берёт результат предыдущей функции обновления и передаёт его как `n` следующей функции, и так далее:

| обновление в очереди | `n` | результат |
|--------------|---------|-----|
| `n => n + 1` | `0` | `0 + 1 = 1` |
| `n => n + 1` | `1` | `1 + 1 = 2` |
| `n => n + 1` | `2` | `2 + 1 = 3` |

React сохраняет `3` как окончательный результат и возвращает его из `useState`.

Поэтому в приведённом выше примере нажатие «+3» правильно увеличивает значение на три.

### Что произойдёт, если обновить состояние после его замены {/*what-happens-if-you-update-state-after-replacing-it*/}

А что насчёт такого обработчика событий? Как вы думаете, чему будет равно `number` при следующем рендеринге?

```js
<button onClick={() => {
  setNumber(number + 5);
  setNumber(n => n + 1);
}}>
```

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setNumber(n => n + 1);
      }}>Increase the number</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

Этот обработчик событий сообщает React следующее:

1. `setNumber(number + 5)`: `number` равен `0`, значит вызывается `setNumber(0 + 5)`. React добавляет в очередь команду *«заменить на `5`»*.
2. `setNumber(n => n + 1)`: `n => n + 1` — функция обновления. React добавляет в очередь *эту функцию*.

Во время следующего рендеринга React проходит по очереди состояний:

| обновление в очереди | `n` | результат |
|--------------|---------|-----|
| «заменить на `5`» | `0` (не используется) | `5` |
| `n => n + 1` | `5` | `5 + 1 = 6` |

React сохраняет `6` как окончательный результат и возвращает его из `useState`.

<Note>

Возможно, вы заметили, что `setState(5)` фактически работает как `setState(n => 5)`, но `n` не используется!

</Note>

### Что произойдёт, если заменить состояние после его обновления {/*what-happens-if-you-replace-state-after-updating-it*/}

Попробуем ещё один пример. Как вы думаете, чему будет равно `number` при следующем рендеринге?

```js
<button onClick={() => {
  setNumber(number + 5);
  setNumber(n => n + 1);
  setNumber(42);
}}>
```

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setNumber(n => n + 1);
        setNumber(42);
      }}>Increase the number</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

Вот как React обрабатывает эти строки при выполнении обработчика событий:

1. `setNumber(number + 5)`: `number` равен `0`, значит вызывается `setNumber(0 + 5)`. React добавляет в очередь команду *«заменить на `5`»*.
2. `setNumber(n => n + 1)`: `n => n + 1` — функция обновления. React добавляет в очередь *эту функцию*.
3. `setNumber(42)`: React добавляет в очередь команду *«заменить на `42`»*.

Во время следующего рендеринга React проходит по очереди состояний:

| обновление в очереди | `n` | результат |
|--------------|---------|-----|
| «заменить на `5`» | `0` (не используется) | `5` |
| `n => n + 1` | `5` | `5 + 1 = 6` |
| «заменить на `42`» | `6` (не используется) | `42` |

Затем React сохраняет `42` как окончательный результат и возвращает его из `useState`.

Итак, аргумент функции установки состояния `setNumber` можно понимать так:

* **Функция обновления** (например, `n => n + 1`) добавляется в очередь.
* **Любое другое значение** (например, число `5`) добавляет в очередь команду «заменить на `5`», игнорируя то, что уже стоит в очереди.

Когда обработчик событий завершится, React запустит повторный рендеринг. Во время этого рендеринга React обработает очередь. Функции обновления выполняются во время рендеринга, поэтому **они должны быть [чистыми](/learn/keeping-components-pure)** и только *возвращать* результат. Не пытайтесь устанавливать состояние внутри них или запускать другие побочные эффекты. В Strict Mode React вызовет каждую функцию обновления дважды (но отбросит второй результат), чтобы помочь вам найти ошибки.

### Соглашения об именовании {/*naming-conventions*/}

Аргумент функции обновления обычно называют по первой букве соответствующей переменной состояния:

```js
setEnabled(e => !e);
setLastName(ln => ln.reverse());
setFriendCount(fc => fc * 2);
```

Если вам удобнее более подробный код, можно повторить полное имя переменной состояния, например `setEnabled(enabled => !enabled)`, или использовать префикс, например `setEnabled(prevEnabled => !prevEnabled)`.

<Recap>

* Установка состояния не меняет переменную в уже выполняющемся рендеринге, а запрашивает новый рендеринг.
* React обрабатывает обновления состояния после завершения обработчиков событий. Это называется пакетной обработкой.
* Чтобы несколько раз обновить состояние в рамках одного события, можно передать функцию обновления `setNumber(n => n + 1)`.

</Recap>

<Challenges>

#### Исправьте счётчик запросов {/*fix-a-request-counter*/}

Вы работаете над приложением — маркетплейсом произведений искусства, которое позволяет пользователю одновременно отправлять несколько заказов на один товар. Каждый раз, когда пользователь нажимает кнопку «Купить», счётчик «Ожидают обработки» должен увеличиваться на единицу. Через три секунды счётчик «Ожидают обработки» должен уменьшиться, а счётчик «Завершено» — увеличиться.

Однако счётчик «Ожидают обработки» работает не так, как задумано. При нажатии «Купить» он уменьшается до `-1` (такого быть не должно!). Если быстро нажать дважды, оба счётчика ведут себя непредсказуемо.

Почему это происходит? Исправьте оба счётчика.

<Sandpack>

```js
import { useState } from 'react';

export default function RequestTracker() {
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);

  async function handleClick() {
    setPending(pending + 1);
    await delay(3000);
    setPending(pending - 1);
    setCompleted(completed + 1);
  }

  return (
    <>
      <h3>
        Pending: {pending}
      </h3>
      <h3>
        Completed: {completed}
      </h3>
      <button onClick={handleClick}>
        Buy
      </button>
    </>
  );
}

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}
```

</Sandpack>

<Solution>

В обработчике события `handleClick` значения `pending` и `completed` соответствуют состоянию на момент клика. При первом рендеринге `pending` был равен `0`, поэтому `setPending(pending - 1)` превращается в `setPending(-1)`, что неверно. Поскольку вам нужно *увеличивать* или *уменьшать* счётчики, а не задавать конкретные значения, вычисленные в момент клика, можно передать функции обновления:

<Sandpack>

```js
import { useState } from 'react';

export default function RequestTracker() {
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);

  async function handleClick() {
    setPending(p => p + 1);
    await delay(3000);
    setPending(p => p - 1);
    setCompleted(c => c + 1);
  }

  return (
    <>
      <h3>
        Pending: {pending}
      </h3>
      <h3>
        Completed: {completed}
      </h3>
      <button onClick={handleClick}>
        Buy
      </button>
    </>
  );
}

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}
```

</Sandpack>

Так при увеличении или уменьшении счётчика операция будет выполняться относительно его *актуального* состояния, а не того, каким оно было в момент клика.

</Solution>

#### Реализуйте очередь состояния самостоятельно {/*implement-the-state-queue-yourself*/}

В этом задании вы с нуля повторно реализуете небольшую часть React! Это не так сложно, как кажется.

Просмотрите область предпросмотра песочницы. Обратите внимание: там показаны **четыре тестовых случая.** Они соответствуют примерам, которые вы уже видели на этой странице. Ваша задача — реализовать функцию `getFinalState`, чтобы она возвращала правильный результат для каждого случая. Если реализация верна, все четыре теста пройдут.

Функция получит два аргумента: `baseState` — исходное состояние (например, `0`), а `queue` — массив чисел (например, `5`) и функций обновления (например, `n => n + 1`), расположенных в порядке добавления.

Нужно вернуть окончательное состояние, как это показано в таблицах на этой странице!

<Hint>

Если вы не знаете, с чего начать, используйте такую структуру кода:

```js
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  for (let update of queue) {
    if (typeof update === 'function') {
      // TODO: apply the updater function
    } else {
      // TODO: replace the state
    }
  }

  return finalState;
}
```

Заполните пропущенные строки!

</Hint>

<Sandpack>

```js src/processQueue.js active
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  // TODO: do something with the queue...

  return finalState;
}
```

```js src/App.js
import { getFinalState } from './processQueue.js';

function increment(n) {
  return n + 1;
}
increment.toString = () => 'n => n+1';

export default function App() {
  return (
    <>
      <TestCase
        baseState={0}
        queue={[1, 1, 1]}
        expected={1}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          increment,
          increment,
          increment
        ]}
        expected={3}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
        ]}
        expected={6}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
          42,
        ]}
        expected={42}
      />
    </>
  );
}

function TestCase({
  baseState,
  queue,
  expected
}) {
  const actual = getFinalState(baseState, queue);
  return (
    <>
      <p>Base state: <b>{baseState}</b></p>
      <p>Queue: <b>[{queue.join(', ')}]</b></p>
      <p>Expected result: <b>{expected}</b></p>
      <p style={{
        color: actual === expected ?
          'green' :
          'red'
      }}>
        Your result: <b>{actual}</b>
        {' '}
        ({actual === expected ?
          'correct' :
          'wrong'
        })
      </p>
    </>
  );
}
```

</Sandpack>

<Solution>

Вот точный алгоритм, описанный на этой странице и используемый React для вычисления окончательного состояния:

<Sandpack>

```js src/processQueue.js active
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  for (let update of queue) {
    if (typeof update === 'function') {
      // Apply the updater function.
      finalState = update(finalState);
    } else {
      // Replace the next state.
      finalState = update;
    }
  }

  return finalState;
}
```

```js src/App.js
import { getFinalState } from './processQueue.js';

function increment(n) {
  return n + 1;
}
increment.toString = () => 'n => n+1';

export default function App() {
  return (
    <>
      <TestCase
        baseState={0}
        queue={[1, 1, 1]}
        expected={1}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          increment,
          increment,
          increment
        ]}
        expected={3}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
        ]}
        expected={6}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
          42,
        ]}
        expected={42}
      />
    </>
  );
}

function TestCase({
  baseState,
  queue,
  expected
}) {
  const actual = getFinalState(baseState, queue);
  return (
    <>
      <p>Base state: <b>{baseState}</b></p>
      <p>Queue: <b>[{queue.join(', ')}]</b></p>
      <p>Expected result: <b>{expected}</b></p>
      <p style={{
        color: actual === expected ?
          'green' :
          'red'
      }}>
        Your result: <b>{actual}</b>
        {' '}
        ({actual === expected ?
          'correct' :
          'wrong'
        })
      </p>
    </>
  );
}
```

</Sandpack>

Теперь вы знаете, как работает эта часть React!

</Solution>

</Challenges>
