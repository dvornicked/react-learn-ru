---
title: Приёмы выхода за пределы React
---

<Intro>

Некоторым вашим компонентам может потребоваться управлять системами за пределами React и синхронизироваться с ними. Например, установить фокус на поле с помощью API браузера, воспроизвести или приостановить видео, реализованное не на React, либо подключиться к удалённому серверу и получать от него сообщения. В этой главе вы узнаете о специальных приёмах, позволяющих «выйти за пределы React» и подключиться к внешним системам. Большая часть логики и потока данных приложения не должна зависеть от этих возможностей.

</Intro>

<YouWillLearn isChapter={true}>

* [Как «запоминать» информацию без повторного рендеринга](/learn/referencing-values-with-refs)
* [Как получать доступ к DOM-элементам, которыми управляет React](/learn/manipulating-the-dom-with-refs)
* [Как синхронизировать компоненты с внешними системами](/learn/synchronizing-with-effects)
* [Как удалять ненужные эффекты из компонентов](/learn/you-might-not-need-an-effect)
* [Чем жизненный цикл эффекта отличается от жизненного цикла компонента](/learn/lifecycle-of-reactive-effects)
* [Как не допустить повторного запуска эффектов из-за некоторых значений](/learn/separating-events-from-effects)
* [Как реже запускать эффект](/learn/removing-effect-dependencies)
* [Как повторно использовать логику между компонентами](/learn/reusing-logic-with-custom-hooks)

</YouWillLearn>

## Ссылки на значения с помощью ref {/*referencing-values-with-refs*/}

Если нужно, чтобы компонент «запоминал» информацию, но её изменение не [запускало повторный рендеринг](/learn/render-and-commit), используйте *ref*:

```js
const ref = useRef(0);
```

Как и состояние, ref сохраняется в React между повторными рендерингами. Но обновление состояния приводит к повторному рендерингу компонента, а изменение ref — нет! Текущее значение ref доступно через свойство `ref.current`.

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

Ref похож на секретный карман компонента, за которым React не следит. Например, в ref можно хранить [ID таймеров](https://developer.mozilla.org/en-US/docs/Web/API/setTimeout#return_value), [DOM-элементы](https://developer.mozilla.org/en-US/docs/Web/API/Element) и другие объекты, не влияющие на результат рендеринга компонента.

<LearnMore path="/learn/referencing-values-with-refs">

Прочитайте раздел **[«Ссылки на значения с помощью ref»](/learn/referencing-values-with-refs)**, чтобы узнать, как использовать ref для хранения информации.

</LearnMore>

## Манипулирование DOM с помощью ref {/*manipulating-the-dom-with-refs*/}

React автоматически обновляет DOM в соответствии с результатом рендеринга, поэтому компонентам редко нужно манипулировать им самостоятельно. Но иногда может понадобиться доступ к DOM-элементам, которыми управляет React, например чтобы установить фокус на узел, прокрутить к нему страницу или измерить его размер и положение. В React нет встроенного способа выполнять такие действия, поэтому понадобится ref на DOM-узел. Например, нажатие кнопки установит фокус на поле ввода с помощью ref:

<Sandpack>

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

<LearnMore path="/learn/manipulating-the-dom-with-refs">

Прочитайте раздел **[«Манипулирование DOM с помощью ref»](/learn/manipulating-the-dom-with-refs)**, чтобы узнать, как получать доступ к DOM-элементам, которыми управляет React.

</LearnMore>

## Синхронизация с помощью эффектов {/*synchronizing-with-effects*/}

Некоторым компонентам нужно синхронизироваться с внешними системами. Например, вы можете управлять не React-компонентом на основе состояния React, настраивать подключение к серверу или отправлять запись в аналитику, когда компонент появляется на экране. В отличие от обработчиков событий, которые позволяют реагировать на определённые события, *эффекты* запускают код после рендеринга. Используйте их, чтобы синхронизировать компонент с системой за пределами React.

Несколько раз нажмите «Play» и «Pause» и посмотрите, как проигрыватель остаётся синхронизированным со значением пропа `isPlaying`:

<Sandpack>

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [isPlaying]);

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <>
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

</Sandpack>

Многие эффекты также выполняют очистку за собой. Например, эффект, который подключается к серверу чата, должен возвращать *функцию очистки*, сообщающую React, как отключить компонент от сервера:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the chat!</h1>;
}
```

```js src/chat.js
export function createConnection() {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting...');
    },
    disconnect() {
      console.log('❌ Disconnected.');
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
```

</Sandpack>

В режиме разработки React сразу же один раз дополнительно запустит и очистит ваш эффект. Поэтому запись `"✅ Connecting..."` появится дважды. Эта проверка не позволяет забыть реализовать функцию очистки.

<LearnMore path="/learn/synchronizing-with-effects">

Прочитайте раздел **[«Синхронизация с помощью эффектов»](/learn/synchronizing-with-effects)**, чтобы узнать, как синхронизировать компоненты с внешними системами.

</LearnMore>

## Возможно, эффект вам не нужен {/*you-might-not-need-an-effect*/}

Эффекты — это способ выйти за рамки обычной модели React. Они позволяют «выйти за пределы React» и синхронизировать компоненты с внешними системами. Если внешней системы нет (например, вы хотите обновить состояние компонента при изменении пропсов или состояния), эффект не нужен. Удалив ненужные эффекты, вы сделаете код понятнее, ускорите его выполнение и снизите вероятность ошибок.

Есть два распространённых случая, когда эффекты не нужны:
- **Эффекты не нужны для преобразования данных при рендеринге.**
- **Эффекты не нужны для обработки действий пользователя.**

Например, не нужен эффект, чтобы обновлять одно состояние на основе другого:

```js {expectedErrors: {'react-compiler': [8]}} {5-9}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setFullName(firstName + ' ' + lastName);
  }, [firstName, lastName]);
  // ...
}
```

Вместо этого вычисляйте при рендеринге как можно больше данных:

```js {4-5}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  // ✅ Good: calculated during rendering
  const fullName = firstName + ' ' + lastName;
  // ...
}
```

Но для синхронизации с внешними системами эффекты действительно нужны.

<LearnMore path="/learn/you-might-not-need-an-effect">

Прочитайте раздел **[«Возможно, эффект вам не нужен»](/learn/you-might-not-need-an-effect)**, чтобы узнать, как удалить ненужные эффекты.

</LearnMore>

## Жизненный цикл реактивных эффектов {/*lifecycle-of-reactive-effects*/}

Жизненный цикл эффекта отличается от жизненного цикла компонента. Компоненты могут монтироваться, обновляться и размонтироваться. Эффект умеет только начинать синхронизацию чего-либо и позднее прекращать её. Этот цикл может повторяться несколько раз, если эффект зависит от изменяющихся со временем пропсов или состояния.

Этот эффект зависит от значения пропа `roomId`. Пропсы — *реактивные значения*, то есть они могут меняться при повторном рендеринге. Обратите внимание: при изменении `roomId` эффект *синхронизируется заново* и повторно подключается к серверу:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <hr />
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

В React есть правило линтера, которое проверяет, правильно ли указаны зависимости эффекта. Если в приведённом выше примере забыть добавить `roomId` в список зависимостей, линтер автоматически обнаружит ошибку.

<LearnMore path="/learn/lifecycle-of-reactive-effects">

Прочитайте раздел **[«Жизненный цикл реактивных эффектов»](/learn/lifecycle-of-reactive-effects)**, чтобы узнать, чем жизненный цикл эффекта отличается от жизненного цикла компонента.

</LearnMore>

## Отделение событий от эффектов {/*separating-events-from-effects*/}

Обработчики событий запускаются снова, только когда вы повторяете то же действие. Эффекты, в отличие от обработчиков, синхронизируются заново, если прочитанные ими значения, например пропсы или состояние, отличаются от значений при последнем рендеринге. Иногда нужно объединить оба варианта поведения: эффект, который запускается повторно при изменении одних значений, но не других.

Весь код внутри эффектов *реактивен*. Он запускается снова, если из-за повторного рендеринга изменилось какое-либо реактивное значение, которое он читает. Например, этот эффект подключится к чату заново при изменении `roomId` или `theme`:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js
import { useState, useEffect } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, theme]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  let connectedCallback;
  let timeout;
  return {
    connect() {
      timeout = setTimeout(() => {
        if (connectedCallback) {
          connectedCallback();
        }
      }, 100);
    },
    on(event, callback) {
      if (connectedCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'connected') {
        throw Error('Only "connected" event is supported.');
      }
      connectedCallback = callback;
    },
    disconnect() {
      clearTimeout(timeout);
    }
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme) {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```css
label { display: block; margin-top: 10px; }
```

</Sandpack>

Это не лучший вариант: подключаться к чату заново нужно только при изменении `roomId`. Смена `theme` не должна вызывать переподключение! Перенесите чтение `theme` из эффекта в *событие эффекта*:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      onConnected();
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  let connectedCallback;
  let timeout;
  return {
    connect() {
      timeout = setTimeout(() => {
        if (connectedCallback) {
          connectedCallback();
        }
      }, 100);
    },
    on(event, callback) {
      if (connectedCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'connected') {
        throw Error('Only "connected" event is supported.');
      }
      connectedCallback = callback;
    },
    disconnect() {
      clearTimeout(timeout);
    }
  };
}
```

```js src/notifications.js hidden
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme) {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```css
label { display: block; margin-top: 10px; }
```

</Sandpack>

Код внутри событий эффекта не реактивен, поэтому изменение `theme` больше не вызывает повторное подключение эффекта к чату.

<LearnMore path="/learn/separating-events-from-effects">

Прочитайте раздел **[«Отделение событий от эффектов»](/learn/separating-events-from-effects)**, чтобы узнать, как не допустить повторного запуска эффектов из-за некоторых значений.

</LearnMore>

## Удаление зависимостей эффекта {/*removing-effect-dependencies*/}

Когда вы пишете эффект, линтер проверит, включили ли вы в его список зависимостей все реактивные значения (например, пропсы и состояние), которые эффект читает. Это гарантирует, что эффект синхронизируется с актуальными пропсами и состоянием компонента. Избыточные зависимости могут приводить к слишком частому запуску эффекта и даже к бесконечному циклу. Способ убрать их зависит от ситуации.

Например, этот эффект зависит от объекта `options`, который создаётся заново при каждом изменении текста в поле ввода:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
    </>
  );
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <hr />
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

Вы не хотите, чтобы чат подключался заново каждый раз, когда вы начинаете вводить сообщение. Чтобы исправить проблему, создайте объект `options` внутри эффекта. Тогда эффект будет зависеть только от строки `roomId`:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
    </>
  );
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <hr />
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

Обратите внимание: вы не стали сразу удалять зависимость `options` из списка. Это было бы неправильно. Вместо этого вы изменили окружающий код так, чтобы зависимость стала *ненужной*. Считайте список зависимостей перечнем всех реактивных значений, используемых кодом эффекта. Вы не выбираете намеренно, что в него добавить: список описывает ваш код. Чтобы изменить список зависимостей, измените код.

<LearnMore path="/learn/removing-effect-dependencies">

Прочитайте раздел **[«Удаление зависимостей эффекта»](/learn/removing-effect-dependencies)**, чтобы узнать, как реже запускать эффект.

</LearnMore>

## Повторное использование логики с пользовательскими хуками {/*reusing-logic-with-custom-hooks*/}

В React есть встроенные хуки, например `useState`, `useContext` и `useEffect`. Иногда может понадобиться хук для более конкретной задачи: например, загрузки данных, отслеживания того, подключён ли пользователь к сети, или подключения к комнате чата. Для нужд приложения можно создавать собственные хуки.

В этом примере пользовательский хук `usePointerPosition` отслеживает положение курсора, а пользовательский хук `useDelayedValue` возвращает значение, «отстающее» от переданного значения на заданное количество миллисекунд. Переместите курсор по области предпросмотра песочницы, чтобы увидеть след движущихся за ним точек:

<Sandpack>

```js
import { usePointerPosition } from './usePointerPosition.js';
import { useDelayedValue } from './useDelayedValue.js';

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos4, 50);
  return (
    <>
      <Dot position={pos1} opacity={1} />
      <Dot position={pos2} opacity={0.8} />
      <Dot position={pos3} opacity={0.6} />
      <Dot position={pos4} opacity={0.4} />
      <Dot position={pos5} opacity={0.2} />
    </>
  );
}

function Dot({ position, opacity }) {
  return (
    <div style={{
      position: 'absolute',
      backgroundColor: 'pink',
      borderRadius: '50%',
      opacity,
      transform: `translate(${position.x}px, ${position.y}px)`,
      pointerEvents: 'none',
      left: -20,
      top: -20,
      width: 40,
      height: 40,
    }} />
  );
}
```

```js src/usePointerPosition.js
import { useState, useEffect } from 'react';

export function usePointerPosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);
  return position;
}
```

```js src/useDelayedValue.js
import { useState, useEffect } from 'react';

export function useDelayedValue(value, delay) {
  const [delayedValue, setDelayedValue] = useState(value);

  useEffect(() => {
    setTimeout(() => {
      setDelayedValue(value);
    }, delay);
  }, [value, delay]);

  return delayedValue;
}
```

```css
body { min-height: 300px; }
```

</Sandpack>

Вы можете создавать пользовательские хуки, объединять их, передавать данные между ними и повторно использовать их в разных компонентах. По мере роста приложения вам придётся реже писать эффекты вручную, потому что уже написанные пользовательские хуки можно использовать повторно. Сообщество React также поддерживает множество отличных пользовательских хуков.

<LearnMore path="/learn/reusing-logic-with-custom-hooks">

Прочитайте раздел **[«Повторное использование логики с пользовательскими хуками»](/learn/reusing-logic-with-custom-hooks)**, чтобы узнать, как делиться логикой между компонентами.

</LearnMore>

## Что дальше? {/*whats-next*/}

Перейдите к разделу [«Ссылки на значения с помощью ref»](/learn/referencing-values-with-refs), чтобы начать читать эту главу по порядку!
