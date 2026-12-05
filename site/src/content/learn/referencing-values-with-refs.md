---
title: Обращение к значениям с помощью ref
---

<Intro>

Если компоненту нужно «запомнить» какую-либо информацию, но вы не хотите, чтобы она [запускала новый рендеринг](/learn/render-and-commit), можно использовать *ref*.

</Intro>

<YouWillLearn>

- Как добавить ref в компонент
- Как обновить значение ref
- Чем ref отличается от состояния
- Как безопасно использовать ref

</YouWillLearn>

## Добавление ref в компонент {/*adding-a-ref-to-your-component*/}

Добавить ref в компонент можно, импортировав из React хук `useRef`:

```js
import { useRef } from 'react';
```

Внутри компонента вызовите хук `useRef` и передайте ему начальное значение, на которое хотите ссылаться, в качестве единственного аргумента. Например, вот ref со значением `0`:

```js
const ref = useRef(0);
```

`useRef` возвращает объект такого вида:

```js
{
  current: 0 // The value you passed to useRef
}
```

<Illustration src="/images/docs/illustrations/i_ref.png" alt="Стрелка с надписью current спрятана в кармане с надписью ref." />

Получить текущее значение ref можно через свойство `ref.current`. Оно намеренно изменяемое: его можно и читать, и записывать. Это похоже на секретный карман компонента, за которым React не следит. (Именно поэтому ref служит «лазейкой» из одностороннего потока данных React — подробнее об этом ниже!)

В этом примере кнопка увеличивает `ref.current` при каждом нажатии:

<Sandpack>

```js
import { useRef } from 'react';

export default function Counter() {
  let ref = useRef(0);

  function handleClick() {
    ref.current = ref.current + 1;
    alert('You clicked ' + ref.current + ' times!');
  }

  return (
    <button onClick={handleClick}>
      Click me!
    </button>
  );
}
```

</Sandpack>

Ref указывает на число, но, как и [состояние](/learn/state-a-components-memory), он может указывать на что угодно: строку, объект или даже функцию. В отличие от состояния, ref — это обычный объект JavaScript со свойством `current`, которое можно читать и изменять.

Обратите внимание: **компонент не перерисовывается при каждом увеличении значения.** Как и состояние, ref сохраняется в React между повторными рендерингами. Однако установка состояния вызывает повторный рендеринг компонента, а изменение ref — нет!

## Пример: создание секундомера {/*example-building-a-stopwatch*/}

В одном компоненте можно сочетать ref и состояние. Например, создадим секундомер, который пользователь запускает и останавливает кнопкой. Чтобы отображать время, прошедшее с момента нажатия «Старт», нужно отслеживать, когда была нажата кнопка «Старт», и текущее время. **Эта информация используется при рендеринге, поэтому будем хранить её в состоянии:**

```js
const [startTime, setStartTime] = useState(null);
const [now, setNow] = useState(null);
```

При нажатии пользователем «Старт» используйте [`setInterval`](https://developer.mozilla.org/docs/Web/API/setInterval), чтобы обновлять время каждые 10 миллисекунд:

<Sandpack>

```js
import { useState } from 'react';

export default function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);

  function handleStart() {
    // Start counting.
    setStartTime(Date.now());
    setNow(Date.now());

    setInterval(() => {
      // Update the current time every 10ms.
      setNow(Date.now());
    }, 10);
  }

  let secondsPassed = 0;
  if (startTime != null && now != null) {
    secondsPassed = (now - startTime) / 1000;
  }

  return (
    <>
      <h1>Time passed: {secondsPassed.toFixed(3)}</h1>
      <button onClick={handleStart}>
        Start
      </button>
    </>
  );
}
```

</Sandpack>

При нажатии кнопки «Стоп» нужно отменить существующий интервал, чтобы он перестал обновлять переменную состояния `now`. Для этого можно вызвать [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval), но ей нужно передать идентификатор интервала, который вернул вызов `setInterval` после нажатия пользователем «Старт». Этот идентификатор нужно где-то сохранить. **Поскольку он не используется при рендеринге, его можно хранить в ref:**

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);
  const intervalRef = useRef(null);

  function handleStart() {
    setStartTime(Date.now());
    setNow(Date.now());

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setNow(Date.now());
    }, 10);
  }

  function handleStop() {
    clearInterval(intervalRef.current);
  }

  let secondsPassed = 0;
  if (startTime != null && now != null) {
    secondsPassed = (now - startTime) / 1000;
  }

  return (
    <>
      <h1>Time passed: {secondsPassed.toFixed(3)}</h1>
      <button onClick={handleStart}>
        Start
      </button>
      <button onClick={handleStop}>
        Stop
      </button>
    </>
  );
}
```

</Sandpack>

Если информация используется при рендеринге, храните её в состоянии. Если она нужна только обработчикам событий и её изменение не требует повторного рендеринга, ref может оказаться более эффективным решением.

## Различия между ref и состоянием {/*differences-between-refs-and-state*/}

Возможно, ref кажется вам менее «строгим», чем состояние: например, его можно изменять, а не всегда использовать функцию установки состояния. Но в большинстве случаев лучше использовать состояние. Ref — это «лазейка», которая редко бывает нужна. Вот сравнение состояния и ref:

| ref | состояние |
| --- | --- |
| `useRef(initialValue)` возвращает `{ current: initialValue }` | `useState(initialValue)` возвращает текущее значение переменной состояния и функцию установки состояния (`[value, setValue]`) |
| При изменении не вызывает повторный рендеринг. | При изменении вызывает повторный рендеринг. |
| Изменяемый: значение `current` можно менять и обновлять вне процесса рендеринга. | «Неизменяемое»: чтобы изменить переменные состояния и поставить в очередь повторный рендеринг, нужно использовать функцию установки состояния. |
| Не следует читать (или записывать) значение `current` во время рендеринга. | Состояние можно читать в любое время. Однако у каждого рендеринга есть собственный [снимок](/learn/state-as-a-snapshot) состояния, который не меняется. |

Вот кнопка-счётчик, реализованная с помощью состояния:

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      You clicked {count} times
    </button>
  );
}
```

</Sandpack>

Поскольку значение `count` отображается на экране, для него уместно использовать состояние. Когда значение счётчика устанавливается через `setCount()`, React повторно рендерит компонент и обновляет экран.

Если попробовать реализовать это с помощью ref, React не будет повторно рендерить компонент, и вы не увидите, как меняется счётчик! Убедитесь сами: при нажатии на кнопку **её текст не обновляется**:

<Sandpack>

```js {expectedErrors: {'react-compiler': [13]}}
import { useRef } from 'react';

export default function Counter() {
  let countRef = useRef(0);

  function handleClick() {
    // This doesn't re-render the component!
    countRef.current = countRef.current + 1;
  }

  return (
    <button onClick={handleClick}>
      You clicked {countRef.current} times
    </button>
  );
}
```

</Sandpack>

Поэтому чтение `ref.current` во время рендеринга приводит к ненадёжному коду. Если вам это нужно, используйте состояние.

<DeepDive>

#### Как useRef устроен внутри? {/*how-does-use-ref-work-inside*/}

Хотя `useState` и `useRef` предоставляет React, в принципе `useRef` можно реализовать _поверх_ `useState`. Можно представить, что внутри React `useRef` реализован так:

```js
// Inside of React
function useRef(initialValue) {
  const [ref, unused] = useState({ current: initialValue });
  return ref;
}
```

Во время первого рендеринга `useRef` возвращает `{ current: initialValue }`. React сохраняет этот объект, поэтому при следующем рендеринге возвращается тот же объект. Обратите внимание: в этом примере функция установки состояния не используется. Она и не нужна, ведь `useRef` всегда должен возвращать один и тот же объект!

React предоставляет встроенную версию `useRef`, потому что на практике он нужен достаточно часто. Но его можно представить как обычную переменную состояния без функции установки. Если вы знакомы с объектно-ориентированным программированием, ref может напомнить вам поля экземпляра: вместо `this.something` вы пишете `somethingRef.current`.

</DeepDive>

## Когда использовать ref {/*when-to-use-refs*/}

Обычно ref используют, когда компоненту нужно «выйти за пределы» React и взаимодействовать с внешними API — часто с API браузера, не влияющим на внешний вид компонента. Вот несколько таких редких случаев:

- Хранение [идентификаторов таймеров](https://developer.mozilla.org/docs/Web/API/setTimeout)
- Хранение и изменение [элементов DOM](https://developer.mozilla.org/docs/Web/API/Element); об этом мы расскажем [на следующей странице](/learn/manipulating-the-dom-with-refs)
- Хранение других объектов, не нужных для вычисления JSX.

Если компоненту нужно хранить значение, не влияющее на логику рендеринга, используйте ref.

## Рекомендации по использованию ref {/*best-practices-for-refs*/}

Следующие принципы помогут сделать компоненты более предсказуемыми:

- **Считайте ref запасным выходом.** Ref полезен при работе с внешними системами или API браузера. Если на ref опирается значительная часть логики и потока данных приложения, возможно, стоит пересмотреть подход.
- **Не читайте и не записывайте `ref.current` во время рендеринга.** Если информация нужна во время рендеринга, используйте [состояние](/learn/state-a-components-memory). Поскольку React не знает, когда меняется `ref.current`, даже чтение этого значения во время рендеринга затрудняет предсказание поведения компонента. (Единственное исключение — код вроде `if (!ref.current) ref.current = new Thing()`, который задаёт значение ref только один раз, во время первого рендеринга.)

Ограничения состояния React не распространяются на ref. Например, состояние работает как [снимок для каждого рендеринга](/learn/state-as-a-snapshot) и [не обновляется синхронно.](/learn/queueing-a-series-of-state-updates) Но при изменении текущего значения ref оно меняется немедленно:

```js
ref.current = 5;
console.log(ref.current); // 5
```

Это происходит потому, что **сам ref — обычный объект JavaScript**, и он ведёт себя как обычный объект.

При работе с ref не нужно беспокоиться и об [избегании мутаций](/learn/updating-objects-in-state). Если изменяемый объект не используется при рендеринге, React безразлично, что вы делаете с ref или его содержимым.

## Ref и DOM {/*refs-and-the-dom*/}

Ref может указывать на любое значение. Однако чаще всего с его помощью обращаются к элементу DOM. Например, это удобно, если нужно программно установить фокус на поле ввода. Когда вы передаёте ref в атрибут `ref` в JSX, например `<div ref={myRef}>`, React помещает соответствующий элемент DOM в `myRef.current`. Когда элемент удаляется из DOM, React обновляет `myRef.current` и устанавливает значение `null`. Подробнее об этом читайте в статье [«Изменение DOM с помощью ref».](/learn/manipulating-the-dom-with-refs)

<Recap>

- Ref — это запасной способ хранить значения, которые не используются при рендеринге. Обычно он нужен нечасто.
- Ref — обычный объект JavaScript с единственным свойством `current`, которое можно читать и устанавливать.
- Чтобы React предоставил ref, вызовите хук `useRef`.
- Как и состояние, ref позволяет сохранять информацию между повторными рендерингами компонента.
- В отличие от состояния, установка значения `current` у ref не вызывает повторный рендеринг.
- Не читайте и не записывайте `ref.current` во время рендеринга: так поведение компонента становится непредсказуемым.

</Recap>

<Challenges>

#### Исправьте сломанное поле ввода чата {/*fix-a-broken-chat-input*/}

Введите сообщение и нажмите «Отправить». Вы увидите, что уведомление «Отправлено!» появляется с задержкой в три секунды. Пока оно не появилось, видна кнопка «Отменить». Нажмите её. Эта кнопка должна отменить появление сообщения «Отправлено!»: для этого она вызывает [`clearTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/clearTimeout) с идентификатором таймера, сохранённым во время `handleSend`. Однако даже после нажатия «Отменить» сообщение «Отправлено!» всё равно появляется. Найдите причину и исправьте её.

<Hint>

Обычные переменные вроде `let timeoutID` не «переживают» повторный рендеринг: каждый раз компонент запускается заново и его переменные инициализируются заново. Может быть, идентификатор таймера нужно хранить в другом месте?

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [10]}}
import { useState } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  let timeoutID = null;

  function handleSend() {
    setIsSending(true);
    timeoutID = setTimeout(() => {
      alert('Sent!');
      setIsSending(false);
    }, 3000);
  }

  function handleUndo() {
    setIsSending(false);
    clearTimeout(timeoutID);
  }

  return (
    <>
      <input
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        disabled={isSending}
        onClick={handleSend}>
        {isSending ? 'Sending...' : 'Send'}
      </button>
      {isSending &&
        <button onClick={handleUndo}>
          Undo
        </button>
      }
    </>
  );
}
```

</Sandpack>

<Solution>

При каждом повторном рендеринге компонента (например, после установки состояния) все локальные переменные заново инициализируются. Поэтому нельзя сохранить идентификатор таймера в локальной переменной `timeoutID` и ожидать, что другой обработчик событий «увидит» его в будущем. Вместо этого сохраните идентификатор в ref, который React будет хранить между рендерингами.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const timeoutRef = useRef(null);

  function handleSend() {
    setIsSending(true);
    timeoutRef.current = setTimeout(() => {
      alert('Sent!');
      setIsSending(false);
    }, 3000);
  }

  function handleUndo() {
    setIsSending(false);
    clearTimeout(timeoutRef.current);
  }

  return (
    <>
      <input
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        disabled={isSending}
        onClick={handleSend}>
        {isSending ? 'Sending...' : 'Send'}
      </button>
      {isSending &&
        <button onClick={handleUndo}>
          Undo
        </button>
      }
    </>
  );
}
```

</Sandpack>

</Solution>

#### Исправьте компонент, который не перерисовывается {/*fix-a-component-failing-to-re-render*/}

Эта кнопка должна переключаться между надписями «Вкл.» и «Выкл.», но всегда показывает «Выкл.». Что не так в этом коде? Исправьте его.

<Sandpack>

```js {expectedErrors: {'react-compiler': [10]}}
import { useRef } from 'react';

export default function Toggle() {
  const isOnRef = useRef(false);

  return (
    <button onClick={() => {
      isOnRef.current = !isOnRef.current;
    }}>
      {isOnRef.current ? 'On' : 'Off'}
    </button>
  );
}
```

</Sandpack>

<Solution>

В этом примере текущее значение ref используется для вычисления результата рендеринга: `{isOnRef.current ? 'On' : 'Off'}`. Это признак того, что такую информацию не нужно хранить в ref; её следовало поместить в состояние. Чтобы исправить ошибку, удалите ref и используйте состояние:

<Sandpack>

```js
import { useState } from 'react';

export default function Toggle() {
  const [isOn, setIsOn] = useState(false);

  return (
    <button onClick={() => {
      setIsOn(!isOn);
    }}>
      {isOn ? 'On' : 'Off'}
    </button>
  );
}
```

</Sandpack>

</Solution>

#### Исправьте задержку повторного вызова {/*fix-debouncing*/}

В этом примере обработчики нажатия всех кнопок используют [«устранение дребезга».](https://kettanaito.com/blog/debounce-vs-throttle) Чтобы понять, что это значит, нажмите одну из кнопок. Обратите внимание: сообщение появляется через секунду. Если во время ожидания нажать кнопку ещё раз, таймер сбросится. Поэтому, если быстро нажимать одну и ту же кнопку много раз, сообщение появится только через секунду *после того, как вы перестанете нажимать*. Устранение дребезга позволяет отложить действие до момента, когда пользователь «перестанет что-либо делать».

Пример работает, но не совсем так, как задумано. Кнопки не независимы. Чтобы увидеть проблему, нажмите одну кнопку, а затем сразу другую. Можно ожидать, что через некоторое время появятся сообщения от обеих кнопок. Но появляется только сообщение от последней, а сообщение от первой теряется.

Почему кнопки мешают друг другу? Найдите и исправьте проблему.

<Hint>

Переменная с последним идентификатором таймера общая для всех компонентов `DebouncedButton`. Поэтому нажатие одной кнопки сбрасывает таймер другой. Можно ли хранить отдельный идентификатор таймера для каждой кнопки?

</Hint>

<Sandpack>

```js
let timeoutID;

function DebouncedButton({ onClick, children }) {
  return (
    <button onClick={() => {
      clearTimeout(timeoutID);
      timeoutID = setTimeout(() => {
        onClick();
      }, 1000);
    }}>
      {children}
    </button>
  );
}

export default function Dashboard() {
  return (
    <>
      <DebouncedButton
        onClick={() => alert('Spaceship launched!')}
      >
        Launch the spaceship
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Soup boiled!')}
      >
        Boil the soup
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Lullaby sung!')}
      >
        Sing a lullaby
      </DebouncedButton>
    </>
  )
}
```

```css
button { display: block; margin: 10px; }
```

</Sandpack>

<Solution>

Переменная вроде `timeoutID` общая для всех компонентов. Поэтому нажатие второй кнопки сбрасывает ожидающий таймер первой. Чтобы исправить это, храните таймер в ref. У каждой кнопки будет собственный ref, поэтому они не будут конфликтовать. Обратите внимание: при быстром нажатии обеих кнопок появятся оба сообщения.

<Sandpack>

```js
import { useRef } from 'react';

function DebouncedButton({ onClick, children }) {
  const timeoutRef = useRef(null);
  return (
    <button onClick={() => {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        onClick();
      }, 1000);
    }}>
      {children}
    </button>
  );
}

export default function Dashboard() {
  return (
    <>
      <DebouncedButton
        onClick={() => alert('Spaceship launched!')}
      >
        Launch the spaceship
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Soup boiled!')}
      >
        Boil the soup
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Lullaby sung!')}
      >
        Sing a lullaby
      </DebouncedButton>
    </>
  )
}
```

```css
button { display: block; margin: 10px; }
```

</Sandpack>

</Solution>

#### Прочитайте актуальное состояние {/*read-the-latest-state*/}

В этом примере после нажатия «Отправить» сообщение появляется с небольшой задержкой. Введите «привет», нажмите «Отправить», а затем быстро измените текст в поле ввода. Несмотря на изменения, уведомление всё равно покажет «привет» — значение состояния [на момент](/learn/state-as-a-snapshot#state-over-time), когда была нажата кнопка.

Обычно такое поведение и нужно в приложении. Но иногда асинхронному коду требуется прочитать *самую актуальную* версию состояния. Можете придумать, как сделать так, чтобы уведомление показывало *текущий* текст в поле ввода, а не тот, который был там во время клика?

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');

  function handleSend() {
    setTimeout(() => {
      alert('Sending: ' + text);
    }, 3000);
  }

  return (
    <>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        onClick={handleSend}>
        Send
      </button>
    </>
  );
}
```

</Sandpack>

<Solution>

Состояние работает [как снимок](/learn/state-as-a-snapshot), поэтому асинхронная операция вроде таймера не может прочитать его актуальное значение. Однако последнее значение текста можно хранить в ref. Ref изменяемый, поэтому свойство `current` можно прочитать в любой момент. Поскольку в этом примере текущий текст также используется при рендеринге, понадобятся *и* переменная состояния (для рендеринга), *и* ref (чтобы прочитать значение в таймере). Обновлять значение текущего ref придётся вручную.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const textRef = useRef(text);

  function handleChange(e) {
    setText(e.target.value);
    textRef.current = e.target.value;
  }

  function handleSend() {
    setTimeout(() => {
      alert('Sending: ' + textRef.current);
    }, 3000);
  }

  return (
    <>
      <input
        value={text}
        onChange={handleChange}
      />
      <button
        onClick={handleSend}>
        Send
      </button>
    </>
  );
}
```

</Sandpack>

</Solution>

</Challenges>
