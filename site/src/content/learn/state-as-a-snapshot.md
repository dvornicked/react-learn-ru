---
title: Состояние как снимок
---

<Intro>

Переменные состояния могут выглядеть как обычные переменные JavaScript, значения которых можно читать и записывать. Однако состояние больше похоже на снимок. Его установка не меняет уже имеющуюся переменную состояния, а запускает повторный рендеринг.

</Intro>

<YouWillLearn>

* Как установка состояния запускает повторный рендеринг
* Когда и как обновляется состояние
* Почему состояние не обновляется сразу после установки
* Как обработчики событий получают доступ к «снимку» состояния

</YouWillLearn>

## Установка состояния запускает рендеринг {/*setting-state-triggers-renders*/}

Может показаться, что интерфейс меняется напрямую в ответ на действие пользователя, например щелчок. В React это устроено немного иначе. На предыдущей странице вы узнали, что [установка состояния запрашивает повторный рендеринг](/learn/render-and-commit#step-1-trigger-a-render) в React. Значит, чтобы интерфейс отреагировал на событие, нужно *обновить состояние*.

В этом примере при нажатии «Send» вызов `setIsSent(true)` просит React повторно отрендерить интерфейс:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [isSent, setIsSent] = useState(false);
  const [message, setMessage] = useState('Hi!');
  if (isSent) {
    return <h1>Your message is on its way!</h1>
  }
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      setIsSent(true);
      sendMessage(message);
    }}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}

function sendMessage(message) {
  // ...
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

Вот что происходит при нажатии кнопки:

1. Выполняется обработчик события `onSubmit`.
2. Вызов `setIsSent(true)` устанавливает `isSent` в `true` и ставит новый рендеринг в очередь.
3. React повторно рендерит компонент в соответствии с новым значением `isSent`.

Рассмотрим подробнее связь состояния с рендерингом.

## Рендеринг создаёт снимок во времени {/*rendering-takes-a-snapshot-in-time*/}

[«Рендеринг»](/learn/render-and-commit#step-2-react-renders-your-components) означает, что React вызывает функцию-компонент. Возвращённый ею JSX похож на снимок интерфейса в определённый момент времени. Его пропсы, обработчики событий и локальные переменные вычислены **на основе состояния во время рендеринга.**

В отличие от фотографии или кадра фильма, возвращённый снимок интерфейса интерактивен. Он содержит логику, например обработчики событий, которые определяют реакцию на действия пользователя. React обновляет экран в соответствии с этим снимком и связывает с ним обработчики событий. Поэтому нажатие кнопки запускает обработчик щелчка из возвращённого JSX.

При повторном рендеринге компонента React:

1. Снова вызывает вашу функцию.
2. Получает от функции новый снимок JSX.
3. Обновляет экран в соответствии с возвращённым функцией снимком.

<IllustrationBlock sequential>
    <Illustration caption="React выполняет функцию" src="/images/docs/illustrations/i_render1.png" />
    <Illustration caption="Вычисление снимка" src="/images/docs/illustrations/i_render2.png" />
    <Illustration caption="Обновление дерева DOM" src="/images/docs/illustrations/i_render3.png" />
</IllustrationBlock>

Как часть памяти компонента состояние не похоже на обычную переменную, которая исчезает после возврата из функции. На самом деле состояние «живет» в самом React — словно на полке! — за пределами функции. Когда React вызывает компонент, он передаёт ему снимок состояния для этого рендеринга. Компонент возвращает снимок интерфейса с новым набором пропсов и обработчиков событий в JSX, и всё это вычислено **на основе значений состояния во время данного рендеринга!**

<IllustrationBlock sequential>
  <Illustration caption="Вы просите React обновить состояние" src="/images/docs/illustrations/i_state-snapshot1.png" />
  <Illustration caption="React обновляет значение состояния" src="/images/docs/illustrations/i_state-snapshot2.png" />
  <Illustration caption="React передаёт компоненту снимок значения состояния" src="/images/docs/illustrations/i_state-snapshot3.png" />
</IllustrationBlock>

Небольшой эксперимент покажет, как это работает. Может показаться, что нажатие кнопки «+3» трижды увеличит счётчик, потому что она три раза вызывает `setNumber(number + 1)`.

Посмотрите, что произойдёт при нажатии кнопки «+3»:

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

Обратите внимание: при каждом щелчке `number` увеличивается только один раз!

**Установка состояния изменяет его только для *следующего* рендеринга.** Во время первого рендеринга `number` равен `0`. Поэтому в обработчике `onClick` *этого рендеринга* значение `number` по-прежнему равно `0`, даже после вызова `setNumber(number + 1)`:

```js
<button onClick={() => {
  setNumber(number + 1);
  setNumber(number + 1);
  setNumber(number + 1);
}}>+3</button>
```

Вот что обработчик щелчка этой кнопки сообщает React:

1. `setNumber(number + 1)`: `number` равен `0`, значит вызывается `setNumber(0 + 1)`.
    - React подготовит изменение `number` на `1` при следующем рендеринге.
2. `setNumber(number + 1)`: `number` равен `0`, значит снова вызывается `setNumber(0 + 1)`.
    - React подготовит изменение `number` на `1` при следующем рендеринге.
3. `setNumber(number + 1)`: `number` равен `0`, значит ещё раз вызывается `setNumber(0 + 1)`.
    - React подготовит изменение `number` на `1` при следующем рендеринге.

Несмотря на то что вы трижды вызвали `setNumber(number + 1)`, в обработчике события *этого рендеринга* `number` всегда равен `0`, поэтому состояние трижды устанавливается в `1`. Вот почему после завершения обработчика React повторно отрендерит компонент со значением `number`, равным `1`, а не `3`.

Это также можно увидеть, мысленно подставив значения переменных состояния в код. Поскольку во время *этого рендеринга* переменная состояния `number` равна `0`, обработчик события выглядит так:

```js
<button onClick={() => {
  setNumber(0 + 1);
  setNumber(0 + 1);
  setNumber(0 + 1);
}}>+3</button>
```

Во время следующего рендеринга `number` будет равен `1`, и обработчик щелчка *этого рендеринга* будет выглядеть так:

```js
<button onClick={() => {
  setNumber(1 + 1);
  setNumber(1 + 1);
  setNumber(1 + 1);
}}>+3</button>
```

Поэтому при следующем нажатии кнопки счётчик станет равен `2`, при ещё одном нажатии — `3` и так далее.

## Состояние во времени {/*state-over-time*/}

А теперь попробуйте угадать, что покажет окно оповещения при нажатии этой кнопки:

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
        alert(number);
      }}>+5</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

Если воспользоваться описанным ранее способом подстановки, можно предположить, что в окне появится «0»:

```js
setNumber(0 + 5);
alert(0);
```

А что, если установить таймер, чтобы окно появилось _после_ повторного рендеринга компонента? В нём будет «0» или «5»? Попробуйте угадать!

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
        setTimeout(() => {
          alert(number);
        }, 3000);
      }}>+5</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

Удивлены? Подставив значения в код, вы увидите переданный окну оповещения «снимок» состояния:

```js
setNumber(0 + 5);
setTimeout(() => {
  alert(0);
}, 3000);
```

К моменту появления окна состояние, хранящееся в React, уже могло измениться. Но таймер был запланирован со снимком состояния, который существовал в момент взаимодействия пользователя с интерфейсом!

**Значение переменной состояния не меняется в пределах одного рендеринга,** даже если обработчик события работает асинхронно. Внутри `onClick` *этого рендеринга* значение `number` остаётся равным `0` даже после вызова `setNumber(number + 5)`. Его значение «зафиксировалось», когда React «сделал снимок» интерфейса, вызвав компонент.

Вот пример того, как это помогает обработчикам событий избегать ошибок, связанных со временем выполнения. Ниже показана форма, которая отправляет сообщение с задержкой в пять секунд. Представьте такую ситуацию:

1. Вы нажимаете «Send» и отправляете сообщение «Hello» Alice.
2. Пока не истекли пять секунд задержки, вы меняете значение поля «To» на Bob.

Какое сообщение покажет `alert`? «You said Hello to Alice» или «You said Hello to Bob»? Сделайте предположение на основе полученных знаний, а затем проверьте:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [to, setTo] = useState('Alice');
  const [message, setMessage] = useState('Hello');

  function handleSubmit(e) {
    e.preventDefault();
    setTimeout(() => {
      alert(`You said ${message} to ${to}`);
    }, 5000);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        To:{' '}
        <select
          value={to}
          onChange={e => setTo(e.target.value)}>
          <option value="Alice">Alice</option>
          <option value="Bob">Bob</option>
        </select>
      </label>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

**React сохраняет значения состояния «зафиксированными» в обработчиках событий одного рендеринга.** Не нужно беспокоиться, что состояние изменится, пока выполняется код.

Но что, если нужно прочитать последнее состояние перед повторным рендерингом? Тогда используйте [функцию-обновитель состояния](/learn/queueing-a-series-of-state-updates), о которой рассказывается на следующей странице!

<Recap>

* Установка состояния запрашивает новый рендеринг.
* React хранит состояние за пределами компонента, словно на полке.
* При вызове `useState` React передаёт снимок состояния *для этого рендеринга*.
* Переменные и обработчики событий не «переживают» повторные рендеринги. У каждого рендеринга свои обработчики событий.
* Каждый рендеринг и его функции всегда «видят» снимок состояния, который React передал *этому* рендерингу.
* Значения состояния в обработчиках событий можно мысленно подставлять в код так же, как вы представляете результат JSX.
* Обработчики событий, созданные ранее, содержат значения состояния того рендеринга, в котором они были созданы.

</Recap>

<Challenges>

#### Реализуйте светофор {/*implement-a-traffic-light*/}

Вот компонент пешеходного светофора, который переключается при нажатии кнопки:

<Sandpack>

```js
import { useState } from 'react';

export default function TrafficLight() {
  const [walk, setWalk] = useState(true);

  function handleClick() {
    setWalk(!walk);
  }

  return (
    <>
      <button onClick={handleClick}>
        Change to {walk ? 'Stop' : 'Walk'}
      </button>
      <h1 style={{
        color: walk ? 'darkgreen' : 'darkred'
      }}>
        {walk ? 'Walk' : 'Stop'}
      </h1>
    </>
  );
}
```

```css
h1 { margin-top: 20px; }
```

</Sandpack>

Добавьте `alert` в обработчик щелчка. Когда горит зелёный и написано «Walk», при нажатии кнопки должно появиться сообщение «Stop is next». Когда горит красный и написано «Stop», должно появиться сообщение «Walk is next».

Имеет ли значение, разместите вы `alert` до или после вызова `setWalk`?

<Solution>

Вызов `alert` должен выглядеть так:

<Sandpack>

```js
import { useState } from 'react';

export default function TrafficLight() {
  const [walk, setWalk] = useState(true);

  function handleClick() {
    setWalk(!walk);
    alert(walk ? 'Stop is next' : 'Walk is next');
  }

  return (
    <>
      <button onClick={handleClick}>
        Change to {walk ? 'Stop' : 'Walk'}
      </button>
      <h1 style={{
        color: walk ? 'darkgreen' : 'darkred'
      }}>
        {walk ? 'Walk' : 'Stop'}
      </h1>
    </>
  );
}
```

```css
h1 { margin-top: 20px; }
```

</Sandpack>

Неважно, где именно — до или после вызова `setWalk` — вы разместите `alert`. Значение `walk` для этого рендеринга зафиксировано. Вызов `setWalk` изменит его только для *следующего* рендеринга, но не повлияет на обработчик события предыдущего рендеринга.

Сначала эта строка может показаться неожиданной:

```js
alert(walk ? 'Stop is next' : 'Walk is next');
```

Но она становится понятнее, если прочитать её так: «Если на светофоре написано “Walk now”, сообщение должно быть “Stop is next”». Переменная `walk` внутри обработчика события содержит значение `walk` этого рендеринга и не меняется.

Убедиться в этом можно с помощью подстановки. Когда `walk` равно `true`, получаем:

```js
<button onClick={() => {
  setWalk(false);
  alert('Stop is next');
}}>
  Change to Stop
</button>
<h1 style={{color: 'darkgreen'}}>
  Walk
</h1>
```

Поэтому нажатие «Change to Stop» ставит в очередь рендеринг со значением `walk`, равным `false`, и показывает оповещение «Stop is next».

</Solution>

</Challenges>
