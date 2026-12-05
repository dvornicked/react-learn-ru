---
title: Отделение событий от эффектов
---

<Intro>

Обработчики событий запускаются повторно, только когда вы снова выполняете то же взаимодействие. Эффекты ведут себя иначе: они повторно синхронизируются, если какое-либо используемое ими значение — например, пропс или переменная состояния — отличается от значения при предыдущем рендеринге. Иногда нужно сочетать оба типа поведения: эффект, который запускается повторно при изменении одних значений, но не других. Эта страница расскажет, как этого добиться.

</Intro>

<YouWillLearn>

- Как выбрать между обработчиком событий и эффектом
- Почему эффекты реактивны, а обработчики событий — нет
- Что делать, если вы хотите, чтобы часть кода эффекта не была реактивной
- Что такое события эффекта и как извлечь их из эффектов
- Как читать актуальные пропсы и состояние из эффектов с помощью событий эффекта

</YouWillLearn>

## Выбор между обработчиками событий и эффектами {/*choosing-between-event-handlers-and-effects*/}

Для начала повторим разницу между обработчиками событий и эффектами.

Представьте, что вы реализуете компонент комнаты чата. Требования такие:

1. Компонент должен автоматически подключаться к выбранной комнате чата.
1. При нажатии кнопки «Отправить» он должен отправлять сообщение в чат.

Допустим, код уже написан, но вы не уверены, куда его поместить. Использовать обработчики событий или эффекты? Каждый раз, когда возникает этот вопрос, подумайте, [*почему* должен запускаться этот код.](/learn/synchronizing-with-effects#what-are-effects-and-how-are-they-different-from-events)

### Обработчики событий запускаются в ответ на конкретные взаимодействия {/*event-handlers-run-in-response-to-specific-interactions*/}

С точки зрения пользователя сообщение должно отправляться *в ответ на* нажатие конкретной кнопки «Отправить». Пользователь будет очень недоволен, если сообщение отправится в другое время или по другой причине. Поэтому отправка сообщения должна быть обработчиком события. Обработчики событий позволяют обрабатывать конкретные взаимодействия:

```js {4-6}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');
  // ...
  function handleSendClick() {
    sendMessage(message);
  }
  // ...
  return (
    <>
      <input value={message} onChange={e => setMessage(e.target.value)} />
      <button onClick={handleSendClick}>Send</button>
    </>
  );
}
```

Используя обработчик события, вы можете быть уверены, что `sendMessage(message)` выполнится, *только* если пользователь нажмёт кнопку.

### Эффекты запускаются, когда требуется синхронизация {/*effects-run-whenever-synchronization-is-needed*/}

Помните, что компонент также нужно поддерживать подключённым к комнате чата. Куда поместить этот код?

Причиной запуска этого кода служит не какое-то конкретное взаимодействие. Неважно, почему и как пользователь перешёл на экран комнаты чата. Раз пользователь видит его и может взаимодействовать с ним, компоненту нужно сохранять подключение к выбранному серверу чата. Даже если комната чата была первым экраном приложения и пользователь ещё ничего не сделал, подключение *всё равно* необходимо. Именно поэтому здесь нужен эффект:

```js {3-9}
function ChatRoom({ roomId }) {
  // ...
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]);
  // ...
}
```

Благодаря этому коду активное подключение к текущему серверу чата будет поддерживаться всегда, *независимо* от конкретных действий пользователя. Пользователь мог только открыть приложение, выбрать другую комнату или перейти на другой экран и вернуться — эффект гарантирует, что компонент *останется синхронизированным* с выбранной комнатой и [переподключится, когда это понадобится.](/learn/lifecycle-of-reactive-effects#why-synchronization-may-need-to-happen-more-than-once)

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection, sendMessage } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  function handleSendClick() {
    sendMessage(message);
  }

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
      <button onClick={handleSendClick}>Send</button>
    </>
  );
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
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
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/chat.js
export function sendMessage(message) {
  console.log('🔵 You sent: ' + message);
}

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
input, select { margin-right: 20px; }
```

</Sandpack>

## Реактивные значения и реактивная логика {/*reactive-values-and-reactive-logic*/}

Интуитивно можно сказать, что обработчики событий всегда запускаются «вручную», например нажатием кнопки. Эффекты же запускаются «автоматически»: они выполняются и запускаются повторно настолько часто, насколько это требуется для синхронизации.

Но есть и более точный способ это описать.

Пропсы, состояние и переменные, объявленные внутри тела компонента, называются <CodeStep step={2}>реактивными значениями</CodeStep>. В этом примере `serverUrl` не является реактивным значением, а `roomId` и `message` — являются. Они участвуют в потоке данных рендеринга:

```js [[2, 3, "roomId"], [2, 4, "message"]]
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  // ...
}
```

Реактивные значения могут меняться при повторном рендеринге. Например, пользователь может отредактировать `message` или выбрать другой `roomId` в раскрывающемся списке. Обработчики событий и эффекты по-разному реагируют на эти изменения:

- **Логика обработчиков событий *не реактивна*.** Она не запустится снова, пока пользователь не выполнит то же взаимодействие (например, повторно не нажмёт кнопку). Обработчики могут читать реактивные значения, не «реагируя» на их изменения.
- **Логика эффектов *реактивна*.** Если эффект читает реактивное значение, [нужно указать его как зависимость.](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) Если повторный рендеринг изменит это значение, React снова выполнит логику эффекта с новым значением.

Вернёмся к предыдущему примеру, чтобы показать разницу.

### Логика обработчиков событий не реактивна {/*logic-inside-event-handlers-is-not-reactive*/}

Посмотрите на эту строку кода. Как вы думаете, должна ли эта логика быть реактивной?

```js [[2, 2, "message"]]
    // ...
    sendMessage(message);
    // ...
```

С точки зрения пользователя, **изменение `message` *не* означает, что он хочет отправить сообщение.** Оно означает только, что пользователь печатает. Другими словами, логика отправки сообщения не должна быть реактивной. Она не должна запускаться повторно только потому, что изменилось <CodeStep step={2}>реактивное значение</CodeStep>. Поэтому ей место в обработчике события:

```js {2}
  function handleSendClick() {
    sendMessage(message);
  }
```

Обработчики событий не реактивны, поэтому `sendMessage(message)` выполнится только при нажатии пользователем кнопки «Отправить».

### Логика эффектов реактивна {/*logic-inside-effects-is-reactive*/}

Теперь вернёмся к этим строкам:

```js [[2, 2, "roomId"]]
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    // ...
```

С точки зрения пользователя, **изменение `roomId` *означает*, что он хочет подключиться к другой комнате.** Другими словами, логика подключения к комнате должна быть реактивной. Вы *хотите*, чтобы этот код «следовал за» <CodeStep step={2}>реактивным значением</CodeStep> и запускался снова, если оно изменилось. Поэтому ему место в эффекте:

```js {2-3}
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect()
    };
  }, [roomId]);
```

Эффекты реактивны, поэтому `createConnection(serverUrl, roomId)` и `connection.connect()` выполняются для каждого отличающегося значения `roomId`. Эффект поддерживает подключение к чату синхронизированным с текущей выбранной комнатой.

## Извлечение нереактивной логики из эффектов {/*extracting-non-reactive-logic-out-of-effects*/}

Сложности начинаются, когда нужно сочетать реактивную и нереактивную логику.

Например, представьте, что при подключении пользователя к чату нужно показать уведомление. Вы читаете текущую тему оформления (тёмную или светлую) из пропсов, чтобы уведомление было нужного цвета:

```js {1,4-6}
function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    // ...
```

Однако `theme` — реактивное значение (оно может измениться при повторном рендеринге), а [каждое реактивное значение, читаемое эффектом, нужно указать как его зависимость.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) Поэтому теперь `theme` придётся указать в зависимостях эффекта:

```js {5,11}
function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    return () => {
      connection.disconnect()
    };
  }, [roomId, theme]); // ✅ All dependencies declared
  // ...
```

Поиграйте с примером и попробуйте заметить проблему в работе интерфейса:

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

При изменении `roomId` чат переподключается, как и ожидалось. Но поскольку `theme` тоже указана как зависимость, чат *также* переподключается каждый раз при переключении между тёмной и светлой темой. Это не очень хорошо!

Иными словами, вы *не хотите*, чтобы эта строка была реактивной, хотя она и находится внутри эффекта (который реактивен):

```js
      // ...
      showNotification('Connected!', theme);
      // ...
```

Нужно отделить эту нереактивную логику от окружающего её реактивного эффекта.

### Объявление события эффекта {/*declaring-an-effect-event*/}

Используйте специальный хук [`useEffectEvent`](/reference/react/useEffectEvent), чтобы извлечь эту нереактивную логику из эффекта:

```js {1,4-6}
import { useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });
  // ...
```

Здесь `onConnected` называется *событием эффекта*. Оно является частью логики эффекта, но ведёт себя скорее как обработчик события. Логика внутри него не реактивна и всегда «видит» актуальные значения пропсов и состояния.

Теперь событие эффекта `onConnected` можно вызывать из эффекта:

```js {2-4,9,13}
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
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

Проблема решена. Обратите внимание: зависимость `theme` пришлось *удалить* из списка, поскольку теперь эффект её не использует. Не нужно и *добавлять* туда `onConnected`, потому что **события эффекта не реактивны и не должны входить в список зависимостей.**

Проверьте, что новое поведение работает как ожидалось:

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

События эффекта похожи на обработчики событий. Главное различие в том, что обработчики запускаются в ответ на действия пользователя, а события эффекта вызываются вами из эффектов. События эффекта позволяют «разорвать цепочку» между реактивностью эффектов и кодом, который не должен быть реактивным.

### Чтение актуальных пропсов и состояния с помощью событий эффекта {/*reading-latest-props-and-state-with-effect-events*/}

События эффекта помогают исправить многие ситуации, в которых может возникнуть соблазн отключить линтер зависимостей.

Например, предположим, что эффект регистрирует посещения страницы:

```js
function Page() {
  useEffect(() => {
    logVisit();
  }, []);
  // ...
}
```

Позже вы добавляете на сайт несколько маршрутов. Теперь компонент `Page` получает пропс `url` с текущим путём. Вы хотите передавать `url` при вызове `logVisit`, но линтер зависимостей выдаёт предупреждение:

```js {1,3}
function Page({ url }) {
  useEffect(() => {
    logVisit(url);
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'url'
  // ...
}
```

Подумайте, какого поведения вы хотите. Вы *хотите* регистрировать отдельное посещение для каждого URL, поскольку каждый URL соответствует отдельной странице. Другими словами, вызов `logVisit` *должен* быть реактивным относительно `url`. Поэтому здесь правильно прислушаться к линтеру зависимостей и добавить `url` в зависимости:

```js {4}
function Page({ url }) {
  useEffect(() => {
    logVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

Теперь предположим, что при каждом посещении страницы нужно также включать число товаров в корзине:

```js {2-3,6}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  useEffect(() => {
    logVisit(url, numberOfItems);
  }, [url]); // 🔴 React Hook useEffect has a missing dependency: 'numberOfItems'
  // ...
}
```

Вы использовали `numberOfItems` внутри эффекта, поэтому линтер предлагает добавить его в зависимости. Однако вы *не хотите*, чтобы вызов `logVisit` был реактивным относительно `numberOfItems`. Если пользователь добавит товар в корзину и значение `numberOfItems` изменится, это *не означает*, что он снова посетил страницу. Иными словами, *посещение страницы* в каком-то смысле является «событием»: оно происходит в конкретный момент времени.

Разделите код на две части:

```js {5-7,10}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    onVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

Здесь `onVisit` — событие эффекта. Код внутри него не реактивен. Поэтому можно использовать `numberOfItems` (или любое другое реактивное значение!), не опасаясь, что его изменение приведёт к повторному выполнению окружающего кода.

Сам эффект, напротив, остаётся реактивным. Внутри него используется пропс `url`, поэтому эффект будет запускаться снова при каждом повторном рендеринге с другим `url`. Это, в свою очередь, вызовет событие эффекта `onVisit`.

В результате `logVisit` будет вызван при каждом изменении `url`, используя при этом актуальное значение `numberOfItems`. Но само по себе изменение `numberOfItems` не приведёт к повторному выполнению кода.

<Note>

Возможно, вы спросите: можно ли вызвать `onVisit()` без аргументов и прочитать внутри него `url`?

```js {2,6}
  const onVisit = useEffectEvent(() => {
    logVisit(url, numberOfItems);
  });

  useEffect(() => {
    onVisit();
  }, [url]);
```

Так тоже будет работать, но лучше явно передать `url` событию эффекта. **Передавая `url` аргументом событию эффекта, вы заявляете, что посещение страницы с другим `url` является отдельным «событием» с точки зрения пользователя.** `visitedUrl` — это *часть* произошедшего «события»:

```js {1-2,6}
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    onVisit(url);
  }, [url]);
```

Поскольку событие эффекта явно «запрашивает» `visitedUrl`, теперь вы не сможете случайно удалить `url` из зависимостей эффекта. Если убрать зависимость `url` (и тем самым считать разные посещения одной страницей), линтер предупредит об этом. Нужно, чтобы `onVisit` был реактивным относительно `url`; поэтому вместо чтения `url` внутри события эффекта, где он не был бы реактивным, передавайте его *из* эффекта.

Это особенно важно, если эффект содержит асинхронную логику:

```js {6,8}
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    setTimeout(() => {
      onVisit(url);
    }, 5000); // Delay logging visits
  }, [url]);
```

Здесь `url` внутри `onVisit` соответствует *самому актуальному* `url` (который уже мог измениться), а `visitedUrl` соответствует `url`, из-за которого изначально запустился этот эффект (и вызов `onVisit`).

</Note>

<DeepDive>

#### Можно ли вместо этого отключить линтер зависимостей? {/*is-it-okay-to-suppress-the-dependency-linter-instead*/}

В существующем коде вы иногда можете увидеть, что правило линтера отключили таким образом:

```js {expectedErrors: {'react-compiler': [8]}} {7-9}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  useEffect(() => {
    logVisit(url, numberOfItems);
    // 🔴 Avoid suppressing the linter like this:
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  // ...
}
```

Мы рекомендуем **никогда не отключать линтер.**

Главный недостаток отключения правила в том, что React перестанет предупреждать, когда эффекту нужно «реагировать» на новую реактивную зависимость, которую вы добавили в код. В предыдущем примере вы добавили `url` в зависимости, *потому что* React напомнил вам об этом. Если отключить линтер, при дальнейших изменениях этого эффекта таких напоминаний больше не будет. Это приводит к ошибкам.

Вот пример запутанной ошибки, вызванной отключением линтера. В нём функция `handleMove` должна читать текущее значение переменной состояния `canMove` и решать, должен ли кружок следовать за курсором. Однако внутри `handleMove` значение `canMove` всегда равно `true`.

Понимаете почему?

<Sandpack>

```js {expectedErrors: {'react-compiler': [16]}}
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  function handleMove(e) {
    if (canMove) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
  }

  useEffect(() => {
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <label>
        <input type="checkbox"
          checked={canMove}
          onChange={e => setCanMove(e.target.checked)}
        />
        The dot is allowed to move
      </label>
      <hr />
      <div style={{
        position: 'absolute',
        backgroundColor: 'pink',
        borderRadius: '50%',
        opacity: 0.6,
        transform: `translate(${position.x}px, ${position.y}px)`,
        pointerEvents: 'none',
        left: -20,
        top: -20,
        width: 40,
        height: 40,
      }} />
    </>
  );
}
```

```css
body {
  height: 200px;
}
```

</Sandpack>

Проблема в этом коде — отключённый линтер зависимостей. Если убрать комментарий с отключением правила, вы увидите, что эффект должен зависеть от функции `handleMove`. Это логично: `handleMove` объявлена внутри тела компонента, а значит, является реактивным значением. Все реактивные значения нужно указывать как зависимости, иначе со временем они могут устареть!

Автор исходного кода «солгал» React, заявив, что эффект не зависит (`[]`) ни от каких реактивных значений. Поэтому React не синхронизировал эффект заново после изменения `canMove` (и вместе с ним — `handleMove`). Поскольку повторной синхронизации не произошло, в качестве обработчика события осталась функция `handleMove`, созданная во время первого рендеринга. Тогда `canMove` был равен `true`, поэтому функция `handleMove` из первого рендеринга всегда будет видеть именно это значение (через `handleMove`).

**Если никогда не отключать линтер, вы не столкнётесь с проблемами устаревших значений.**

С `useEffectEvent` нет нужды «лгать» линтеру, и код работает ожидаемо:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  const onMove = useEffectEvent(e => {
    if (canMove) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
  });

  useEffect(() => {
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <>
      <label>
        <input type="checkbox"
          checked={canMove}
          onChange={e => setCanMove(e.target.checked)}
        />
        The dot is allowed to move
      </label>
      <hr />
      <div style={{
        position: 'absolute',
        backgroundColor: 'pink',
        borderRadius: '50%',
        opacity: 0.6,
        transform: `translate(${position.x}px, ${position.y}px)`,
        pointerEvents: 'none',
        left: -20,
        top: -20,
        width: 40,
        height: 40,
      }} />
    </>
  );
}
```

```css
body {
  height: 200px;
}
```

</Sandpack>

Это не означает, что `useEffectEvent` — *всегда* правильное решение. Используйте его только для строк кода, которые не должны быть реактивными. В песочнице выше вы не хотели, чтобы код эффекта реагировал на `canMove`. Поэтому извлечь событие эффекта было уместно.

Прочитайте статью [«Удаление зависимостей эффектов»](/learn/removing-effect-dependencies), где описаны другие правильные альтернативы отключению линтера.

</DeepDive>

### Ограничения событий эффекта {/*limitations-of-effect-events*/}

Использовать события эффекта можно очень ограниченно:

* **Вызывайте их только внутри эффектов.**
* **Никогда не передавайте их другим компонентам или хукам.**

Например, не объявляйте и не передавайте событие эффекта вот так:

```js {4-6,8}
function Timer() {
  const [count, setCount] = useState(0);

  const onTick = useEffectEvent(() => {
    setCount(count + 1);
  });

  useTimer(onTick, 1000); // 🔴 Avoid: Passing Effect Events

  return <h1>{count}</h1>
}

function useTimer(callback, delay) {
  useEffect(() => {
    const id = setInterval(() => {
      callback();
    }, delay);
    return () => {
      clearInterval(id);
    };
  }, [delay, callback]); // Need to specify "callback" in dependencies
}
```

Вместо этого всегда объявляйте события эффекта непосредственно рядом с эффектами, которые их используют:

```js {10-12,16,21}
function Timer() {
  const [count, setCount] = useState(0);
  useTimer(() => {
    setCount(count + 1);
  }, 1000);
  return <h1>{count}</h1>
}

function useTimer(callback, delay) {
  const onTick = useEffectEvent(() => {
    callback();
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick(); // ✅ Good: Only called locally inside an Effect
    }, delay);
    return () => {
      clearInterval(id);
    };
  }, [delay]); // No need to specify "onTick" (an Effect Event) as a dependency
}
```

События эффекта — это нереактивные «части» кода эффекта. Их следует объявлять рядом с эффектом, который их использует.

<Recap>

- Обработчики событий запускаются в ответ на конкретные взаимодействия.
- Эффекты запускаются, когда требуется синхронизация.
- Логика обработчиков событий не реактивна.
- Логика эффектов реактивна.
- Нереактивную логику можно переместить из эффекта в событие эффекта.
- Вызывайте события эффекта только внутри эффектов.
- Не передавайте события эффекта другим компонентам или хукам.

</Recap>

<Challenges>

#### Исправьте переменную, которая не обновляется {/*fix-a-variable-that-doesnt-update*/}

Этот компонент `Timer` хранит переменную состояния `count`, которая увеличивается каждую секунду. Значение, на которое она увеличивается, хранится в переменной состояния `increment`. Переменную `increment` можно изменять кнопками с плюсом и минусом.

Однако сколько бы раз вы ни нажимали кнопку с плюсом, счётчик всё равно увеличивается на единицу в секунду. Что не так с этим кодом? Почему внутри эффекта `increment` всегда равно `1`? Найдите ошибку и исправьте её.

<Hint>

Чтобы исправить этот код, достаточно следовать правилам.

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [14]}}
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

<Solution>

Как обычно при поиске ошибок в эффектах, начните с поиска отключённых правил линтера.

Если убрать комментарий с отключением, React сообщит, что код эффекта зависит от `increment`, но вы «солгали» React, заявив, что эффект не зависит ни от каких реактивных значений (`[]`). Добавьте `increment` в массив зависимостей:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [increment]);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

Теперь при изменении `increment` React повторно синхронизирует эффект и перезапустит интервал.

</Solution>

#### Исправьте замирающий счётчик {/*fix-a-freezing-counter*/}

Этот компонент `Timer` хранит переменную состояния `count`, которая увеличивается каждую секунду. Значение, на которое она увеличивается, хранится в переменной состояния `increment`, которой можно управлять кнопками с плюсом и минусом. Например, нажмите кнопку с плюсом девять раз и обратите внимание: теперь `count` каждую секунду увеличивается на десять, а не на единицу.

В интерфейсе есть небольшая проблема. Если нажимать кнопки с плюсом или минусом чаще одного раза в секунду, может показаться, что сам таймер приостанавливается. Он продолжает работу, только когда после последнего нажатия проходит секунда. Выясните причину и исправьте её так, чтобы таймер срабатывал *каждую* секунду без пауз.

<Hint>

Кажется, эффект, настраивающий таймер, «реагирует» на значение `increment`. Действительно ли строке, использующей текущее значение `increment` для вызова `setCount`, нужно быть реактивной?

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [increment]);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

<Solution>

Проблема в том, что код эффекта использует переменную состояния `increment`. Она входит в зависимости эффекта, поэтому каждое изменение `increment` приводит к повторной синхронизации эффекта и очищает интервал. Если очищать интервал прежде, чем он успеет сработать, будет казаться, что таймер остановился.

Чтобы решить проблему, извлеките из эффекта событие `onTick`:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick();
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```


```css
button { margin: 10px; }
```

</Sandpack>

Поскольку `onTick` — событие эффекта, код внутри него не реактивен. Изменение `increment` не вызывает эффекты.

</Solution>

#### Исправьте неизменяемую задержку {/*fix-a-non-adjustable-delay*/}

В этом примере можно настроить задержку интервала. Она хранится в переменной состояния `delay`, которую меняют две кнопки. Но даже если нажать кнопку «плюс 100 мс», пока `delay` не станет равна 1000 миллисекундам (то есть секунде), таймер всё равно будет срабатывать очень часто — каждые 100 мс. Создаётся впечатление, будто изменения `delay` игнорируются. Найдите и исправьте ошибку.

<Hint>

Код внутри событий эффекта не реактивен. Есть ли случаи, в которых вы *захотели бы*, чтобы вызов `setInterval` запускался повторно?

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);
  const [delay, setDelay] = useState(100);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  const onMount = useEffectEvent(() => {
    return setInterval(() => {
      onTick();
    }, delay);
  });

  useEffect(() => {
    const id = onMount();
    return () => {
      clearInterval(id);
    }
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
      <p>
        Increment delay:
        <button disabled={delay === 100} onClick={() => {
          setDelay(d => d - 100);
        }}>–100 ms</button>
        <b>{delay} ms</b>
        <button onClick={() => {
          setDelay(d => d + 100);
        }}>+100 ms</button>
      </p>
    </>
  );
}
```


```css
button { margin: 10px; }
```

</Sandpack>

<Solution>

Проблема примера в том, что событие эффекта `onMount` извлекли, не подумав, что именно должен делать код. Извлекайте события эффекта только по конкретной причине: когда нужно сделать часть кода нереактивной. Но вызов `setInterval` *должен* быть реактивным относительно переменной состояния `delay`. Если `delay` меняется, нужно заново настроить интервал! Чтобы исправить код, переместите весь реактивный код обратно в эффект:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);
  const [delay, setDelay] = useState(100);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick();
    }, delay);
    return () => {
      clearInterval(id);
    }
  }, [delay]);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
      <p>
        Increment delay:
        <button disabled={delay === 100} onClick={() => {
          setDelay(d => d - 100);
        }}>–100 ms</button>
        <b>{delay} ms</b>
        <button onClick={() => {
          setDelay(d => d + 100);
        }}>+100 ms</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

В целом следует настороженно относиться к функциям вроде `onMount`, которые описывают *время* выполнения фрагмента кода, а не его *назначение*. Сначала они могут казаться «более выразительными», но скрывают смысл. Как правило, события эффекта должны соответствовать тому, что происходит с точки зрения *пользователя*. Например, `onMessage`, `onTick`, `onVisit` и `onConnected` — хорошие имена для событий эффекта. Скорее всего, код внутри них не должен быть реактивным. Напротив, имена `onMount`, `onUpdate`, `onUnmount` и `onAfterRender` слишком общие: в них легко случайно поместить код, который *должен* быть реактивным. Поэтому называйте события эффекта по тому, *что, по мнению пользователя, произошло*, а не по моменту запуска кода.

</Solution>

#### Исправьте задержанное уведомление {/*fix-a-delayed-notification*/}

Когда пользователь подключается к комнате чата, этот компонент показывает уведомление. Но не сразу: уведомление искусственно задерживается на две секунды, чтобы пользователь успел осмотреться в интерфейсе.

Почти всё работает, но есть ошибка. Быстро переключите раскрывающийся список с «general» на «travel», а затем на «music». Если сделать это достаточно быстро, вы увидите два уведомления (как и ожидалось!), но в обоих будет написано «Добро пожаловать в music».

Исправьте поведение: если быстро переключиться с «general» на «travel», а затем на «music», должны появиться два уведомления: сначала «Добро пожаловать в travel», затем «Добро пожаловать в music». (Дополнительное задание: когда уведомления начнут показывать правильные комнаты, измените код так, чтобы отображалось только последнее уведомление.)

<Hint>

Ваш эффект знает, к какой комнате он подключился. Есть ли информация, которую стоит передать событию эффекта?

</Hint>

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
    showNotification('Welcome to ' + roomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      setTimeout(() => {
        onConnected();
      }, 2000);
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

<Solution>

Внутри события эффекта `roomId` имеет значение, которое было *в момент вызова события эффекта*.

Событие эффекта вызывается с задержкой в две секунды. Если быстро переключиться с комнаты travel на music, то к моменту появления уведомления о комнате travel значение `roomId` уже будет равно `"music"`. Поэтому в обоих уведомлениях и говорится «Добро пожаловать в music».

Чтобы исправить проблему, вместо чтения *актуального* значения `roomId` внутри события эффекта сделайте его параметром этого события, например `connectedRoomId`. Затем передайте `roomId` из эффекта, вызвав `onConnected(roomId)`:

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
  const onConnected = useEffectEvent(connectedRoomId => {
    showNotification('Welcome to ' + connectedRoomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      setTimeout(() => {
        onConnected(roomId);
      }, 2000);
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

Эффект, в котором `roomId` имел значение `"travel"` (и который подключился к комнате `"travel"`), покажет уведомление для комнаты `"travel"`. Эффект, в котором `roomId` имел значение `"music"` (и который подключился к комнате `"music"`), покажет уведомление для комнаты `"music"`. Другими словами, `connectedRoomId` приходит из эффекта (он реактивен), а `theme` всегда использует последнее значение.

Чтобы выполнить дополнительное задание, сохраните идентификатор таймера уведомления и очищайте таймер в функции очистки эффекта:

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
  const onConnected = useEffectEvent(connectedRoomId => {
    showNotification('Welcome to ' + connectedRoomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    let notificationTimeoutId;
    connection.on('connected', () => {
      notificationTimeoutId = setTimeout(() => {
        onConnected(roomId);
      }, 2000);
    });
    connection.connect();
    return () => {
      connection.disconnect();
      if (notificationTimeoutId !== undefined) {
        clearTimeout(notificationTimeoutId);
      }
    };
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

Так запланированные уведомления, которые ещё не появились, будут отменены при смене комнаты.

</Solution>

</Challenges>
