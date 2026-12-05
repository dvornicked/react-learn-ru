---
title: Повторное использование логики с пользовательскими хуками
---

<Intro>

В React есть несколько встроенных хуков, например `useState`, `useContext` и `useEffect`. Иногда нужен хук для более конкретной задачи: например, получения данных, отслеживания подключения пользователя к сети или подключения к комнате чата. Возможно, такого хука нет в React, но вы можете создать собственный для нужд приложения.

</Intro>

<YouWillLearn>

- Что такое пользовательские хуки и как написать собственный
- Как повторно использовать логику в разных компонентах
- Как называть и структурировать пользовательские хуки
- Когда и зачем извлекать пользовательские хуки

</YouWillLearn>

## Пользовательские хуки: общий код для разных компонентов {/*custom-hooks-sharing-logic-between-components*/}

Представьте, что вы разрабатываете приложение, активно использующее сеть, как и большинство приложений. Вы хотите предупреждать пользователя, если во время работы с приложением сетевое подключение случайно пропадёт. Как это сделать? Похоже, компоненту понадобятся две вещи:

1. Состояние, отслеживающее, подключена ли сеть.
2. Эффект, который подписывается на глобальные события [`online`](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event) и [`offline`](https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event) и обновляет это состояние.

Так компонент будет [синхронизирован](/learn/synchronizing-with-effects) с состоянием сети. Можно начать примерно так:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function StatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}
```

</Sandpack>

Попробуйте отключить и снова включить сеть и посмотрите, как `StatusBar` обновляется в ответ на ваши действия.

Теперь представьте, что ту же логику нужно использовать в другом компоненте. Например, кнопка «Сохранить» должна отключаться и вместо надписи «Сохранить» показывать «Повторное подключение…», пока сеть недоступна.

Для начала можно скопировать состояние `isOnline` и эффект в `SaveButton`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function SaveButton() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}
```

</Sandpack>

Убедитесь, что после отключения сети внешний вид кнопки меняется.

Оба компонента работают, но дублирование логики в них нежелательно. Несмотря на разный *внешний вид*, вы хотите повторно использовать одну и ту же логику.

### Извлечение собственного пользовательского хука из компонента {/*extracting-your-own-custom-hook-from-a-component*/}

Представьте на минуту, что, подобно [`useState`](/reference/react/useState) и [`useEffect`](/reference/react/useEffect), существует встроенный хук `useOnlineStatus`. Тогда оба компонента можно упростить и убрать дублирование:

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}
```

Такого встроенного хука нет, но вы можете написать его самостоятельно. Объявите функцию `useOnlineStatus` и перенесите в неё повторяющийся код из написанных ранее компонентов:

```js {2-16}
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

В конце функции верните `isOnline`. Так компоненты смогут прочитать это значение:

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

</Sandpack>

Убедитесь, что переключение сети обновляет оба компонента.

Теперь в компонентах меньше повторяющейся логики. **Что ещё важнее, их код описывает *что они хотят сделать* (использовать состояние сети!), а не *как это сделать* (подписаться на события браузера).**

Извлекая логику в пользовательские хуки, вы можете скрыть сложные детали взаимодействия с внешней системой или API браузера. Код компонентов выражает намерение, а не реализацию.

### Имена хуков всегда начинаются с `use` {/*hook-names-always-start-with-use*/}

Приложения React состоят из компонентов. Компоненты, в свою очередь, используют хуки — встроенные или пользовательские. Вы, вероятно, часто будете применять пользовательские хуки, созданные другими, но иногда сможете написать и собственный!

Нужно соблюдать следующие соглашения об именовании:

1. **Имена компонентов React должны начинаться с заглавной буквы,** например `StatusBar` и `SaveButton`. Компоненты React также должны возвращать значение, которое React умеет отображать, например фрагмент JSX.
2. **Имена хуков должны начинаться с `use`, за которым следует заглавная буква,** например встроенный [`useState`](/reference/react/useState) или пользовательский `useOnlineStatus` из примера выше. Хуки могут возвращать значения любого типа.

Благодаря этому соглашению, посмотрев на компонент, вы всегда сможете понять, где может быть «спрятано» его состояние, эффекты и другие возможности React. Например, если внутри компонента вызвать `getColor()`, можно быть уверенным, что внутри этой функции не может находиться состояние React, ведь её имя не начинается с `use`. А вызов `useOnlineStatus()`, скорее всего, будет содержать внутри вызовы других хуков!

<Note>

Если ваш линтер [настроен для React,](/learn/editor-setup#linting) он будет проверять это соглашение об именовании. Прокрутите страницу вверх до песочницы и переименуйте `useOnlineStatus` в `getOnlineStatus`. Обратите внимание: теперь линтер не позволит вызывать внутри неё `useState` или `useEffect`. Вызывать хуки могут только хуки и компоненты!

</Note>

<DeepDive>

#### Должны ли все функции, вызываемые во время рендеринга, начинаться с `use`? {/*should-all-functions-called-during-rendering-start-with-the-use-prefix*/}

Нет. Если функция не *вызывает* хуки, ей не нужно *быть* хуком.

Если функция не вызывает хуки, избегайте префикса `use`. Вместо этого объявите обычную функцию без такого префикса. Например, `useSorted` ниже не вызывает хуки, поэтому лучше назвать её `getSorted`:

```js
// 🔴 Avoid: A Hook that doesn't use Hooks
function useSorted(items) {
  return items.slice().sort();
}

// ✅ Good: A regular function that doesn't use Hooks
function getSorted(items) {
  return items.slice().sort();
}
```

Так обычную функцию можно вызывать где угодно, в том числе внутри условий:

```js
function List({ items, shouldSort }) {
  let displayedItems = items;
  if (shouldSort) {
    // ✅ It's ok to call getSorted() conditionally because it's not a Hook
    displayedItems = getSorted(items);
  }
  // ...
}
```

Добавляйте функции префикс `use` (тем самым превращая её в хук), если внутри она использует хотя бы один хук:

```js
// ✅ Good: A Hook that uses other Hooks
function useAuth() {
  return useContext(Auth);
}
```

Формально React этого не требует. Теоретически можно создать хук, который не вызывает другие хуки. Обычно это запутанный и ограничивающий подход, поэтому его лучше избегать. Но в редких случаях он может оказаться полезен. Например, возможно, сейчас функция не использует хуки, но в будущем вы планируете добавить туда вызовы хуков. Тогда имеет смысл дать ей имя с префиксом `use`:

```js {3-4}
// ✅ Good: A Hook that will likely use some other Hooks later
function useAuth() {
  // TODO: Replace with this line when authentication is implemented:
  // return useContext(Auth);
  return TEST_USER;
}
```

Так компоненты не смогут вызывать её условно. Это станет важно, когда вы действительно добавите внутрь вызовы хуков. Если вы не собираетесь использовать в ней хуки ни сейчас, ни в будущем, не превращайте её в хук.

</DeepDive>

### Пользовательские хуки позволяют делиться логикой с состоянием, но не самим состоянием {/*custom-hooks-let-you-share-stateful-logic-not-state-itself*/}

В предыдущем примере после включения и отключения сети оба компонента обновлялись одновременно. Однако неверно считать, что они совместно используют одну переменную состояния `isOnline`. Посмотрите на этот код:

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  // ...
}

function SaveButton() {
  const isOnline = useOnlineStatus();
  // ...
}
```

Он работает так же, как и до извлечения дублирующегося кода:

```js {2-5,10-13}
function StatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    // ...
  }, []);
  // ...
}

function SaveButton() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    // ...
  }, []);
  // ...
}
```

Это две совершенно независимые переменные состояния и два эффекта! Просто в один и тот же момент они имели одинаковое значение, потому что вы синхронизировали их с одним внешним значением — состоянием сети.

Чтобы нагляднее это показать, рассмотрим другой пример — компонент `Form`:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('Mary');
  const [lastName, setLastName] = useState('Poppins');

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
  }

  function handleLastNameChange(e) {
    setLastName(e.target.value);
  }

  return (
    <>
      <label>
        First name:
        <input value={firstName} onChange={handleFirstNameChange} />
      </label>
      <label>
        Last name:
        <input value={lastName} onChange={handleLastNameChange} />
      </label>
      <p><b>Good morning, {firstName} {lastName}.</b></p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>

Для каждого поля формы повторяется одна и та же логика:

1. Переменная состояния (`firstName` и `lastName`).
1. Обработчик изменения (`handleFirstNameChange` и `handleLastNameChange`).
1. Фрагмент JSX, задающий атрибуты `value` и `onChange` для этого поля ввода.

Повторяющуюся логику можно извлечь в пользовательский хук `useFormInput`:

<Sandpack>

```js
import { useFormInput } from './useFormInput.js';

export default function Form() {
  const firstNameProps = useFormInput('Mary');
  const lastNameProps = useFormInput('Poppins');

  return (
    <>
      <label>
        First name:
        <input {...firstNameProps} />
      </label>
      <label>
        Last name:
        <input {...lastNameProps} />
      </label>
      <p><b>Good morning, {firstNameProps.value} {lastNameProps.value}.</b></p>
    </>
  );
}
```

```js src/useFormInput.js active
import { useState } from 'react';

export function useFormInput(initialValue) {
  const [value, setValue] = useState(initialValue);

  function handleChange(e) {
    setValue(e.target.value);
  }

  const inputProps = {
    value: value,
    onChange: handleChange
  };

  return inputProps;
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>

Обратите внимание: в нём объявлена только *одна* переменная состояния `value`.

Однако компонент `Form` вызывает `useFormInput` *дважды*:

```js
function Form() {
  const firstNameProps = useFormInput('Mary');
  const lastNameProps = useFormInput('Poppins');
  // ...
```

Поэтому это работает так, как если бы вы объявили две отдельные переменные состояния!

**Пользовательские хуки позволяют делиться *логикой, использующей состояние*, но не *самим состоянием*. Каждый вызов хука полностью независим от остальных вызовов этого же хука.** Поэтому две песочницы выше полностью эквивалентны. При желании прокрутите вверх и сравните их. До и после извлечения пользовательского хука поведение одинаковое.

Если нескольким компонентам нужно совместно использовать само состояние, [поднимите его выше и передавайте вниз](/learn/sharing-state-between-components).

## Передача реактивных значений между хуками {/*passing-reactive-values-between-hooks*/}

Код пользовательского хука будет выполняться при каждом повторном рендеринге компонента. Поэтому, как и компоненты, пользовательские хуки [должны быть чистыми.](/learn/keeping-components-pure) Считайте код пользовательского хука частью тела компонента!

Пользовательские хуки рендерятся вместе с компонентом и всегда получают актуальные пропсы и состояние. Чтобы понять, что это значит, рассмотрим пример комнаты чата. Измените URL сервера или комнату чата:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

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
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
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

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

При изменении `serverUrl` или `roomId` эффект [«реагирует» на изменения](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) и повторно синхронизируется. По сообщениям в консоли видно, что чат переподключается при каждом изменении зависимостей эффекта.

Теперь перенесите код эффекта в пользовательский хук:

```js {2-13}
export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

Так компонент `ChatRoom` сможет вызвать пользовательский хук, не заботясь о том, как он устроен:

```js {4-7}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

Код стал намного проще! (Но выполняет то же самое.)

Обратите внимание: логика *по-прежнему реагирует* на изменения пропсов и состояния. Попробуйте изменить URL сервера или выбранную комнату:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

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
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/useChatRoom.js
import { useEffect } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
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

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

Обратите внимание: значение, возвращённое одним хуком:

```js {2}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

вы передаёте как входное значение другому хуку:

```js {6}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

При каждом повторном рендеринге `ChatRoom` передаёт хуку актуальные значения `roomId` и `serverUrl`. Поэтому эффект переподключается к чату, если после повторного рендеринга они изменились. (Если вы работали с программами для обработки аудио или видео, такая цепочка хуков может напомнить цепочку визуальных или звуковых эффектов. Получается, что результат `useState` «подаётся на вход» `useChatRoom`.)

### Передача обработчиков событий в пользовательские хуки {/*passing-event-handlers-to-custom-hooks*/}

Когда вы начнёте использовать `useChatRoom` в большем количестве компонентов, может понадобиться настраивать его поведение. Например, сейчас логика обработки нового сообщения жёстко задана внутри хука:

```js {9-11}
export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

Допустим, эту логику нужно перенести обратно в компонент:

```js {7-9}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl,
    onReceiveMessage(msg) {
      showNotification('New message: ' + msg);
    }
  });
  // ...
```

Для этого измените пользовательский хук так, чтобы он принимал `onReceiveMessage` в качестве одного из именованных параметров:

```js {1,10,13}
export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onReceiveMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl, onReceiveMessage]); // ✅ All dependencies declared
}
```

Так будет работать, но можно улучшить пользовательский хук, если он принимает обработчики событий.

Добавлять `onReceiveMessage` в зависимости нежелательно, потому что тогда чат будет переподключаться при каждом повторном рендеринге компонента. [Оберните обработчик событий в событие эффекта, чтобы убрать его из зависимостей:](/learn/removing-effect-dependencies#wrapping-an-event-handler-from-the-props)

```js {1,4,5,15,18}
import { useEffect, useEffectEvent } from 'react';
// ...

export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  const onMessage = useEffectEvent(onReceiveMessage);

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
}
```

Теперь чат не будет переподключаться при каждом повторном рендеринге `ChatRoom`. Вот полностью рабочий пример передачи обработчика события в пользовательский хук:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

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
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';
import { showNotification } from './notifications.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl,
    onReceiveMessage(msg) {
      showNotification('New message: ' + msg);
    }
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/useChatRoom.js
import { useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection } from './chat.js';

export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  const onMessage = useEffectEvent(onReceiveMessage);

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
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

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

Теперь, чтобы пользоваться `useChatRoom`, вам не нужно знать, *как* он устроен. Его можно добавить в любой другой компонент, передать другие параметры — и он будет работать так же. В этом и состоит сила пользовательских хуков.

## Когда использовать пользовательские хуки {/*when-to-use-custom-hooks*/}

Не нужно извлекать пользовательский хук для каждого небольшого повторяющегося фрагмента кода. Некоторое дублирование допустимо. Например, извлекать `useFormInput` только для обёртки одного вызова `useState`, как в примере выше, вероятно, не нужно.

Однако каждый раз, когда вы пишете эффект, подумайте, не станет ли код понятнее, если обернуть его в пользовательский хук. [Эффекты нужны нечасто,](/learn/you-might-not-need-an-effect) поэтому, если вы пишете эффект, значит, нужно «выйти за пределы React», синхронизироваться с внешней системой или сделать то, для чего у React нет встроенного API. Обёртывание эффекта в пользовательский хук позволяет точно выразить его назначение и поток данных.

Например, рассмотрим компонент `ShippingForm` с двумя раскрывающимися списками: один показывает города, второй — районы выбранного города. Начать можно с такого кода:

```js {3-16,20-35}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  // This Effect fetches cities for a country
  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    return () => {
      ignore = true;
    };
  }, [country]);

  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);
  // This Effect fetches areas for the selected city
  useEffect(() => {
    if (city) {
      let ignore = false;
      fetch(`/api/areas?city=${city}`)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setAreas(json);
          }
        });
      return () => {
        ignore = true;
      };
    }
  }, [city]);

  // ...
```

Несмотря на повторяющийся код, [эти эффекты правильно оставить раздельными.](/learn/removing-effect-dependencies#is-your-effect-doing-several-unrelated-things) Они синхронизируют разные вещи, поэтому не следует объединять их в один эффект. Вместо этого можно упростить `ShippingForm`, извлекая общую логику в пользовательский хук `useData`:

```js {2-18}
function useData(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (url) {
      let ignore = false;
      fetch(url)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setData(json);
          }
        });
      return () => {
        ignore = true;
      };
    }
  }, [url]);
  return data;
}
```

Теперь оба эффекта в `ShippingForm` можно заменить вызовами `useData`:

```js {2,4}
function ShippingForm({ country }) {
  const cities = useData(`/api/cities?country=${country}`);
  const [city, setCity] = useState(null);
  const areas = useData(city ? `/api/areas?city=${city}` : null);
  // ...
```

Извлечение пользовательского хука делает поток данных явным: вы передаёте `url` и получаете `data`. «Спрятав» эффект внутри `useData`, вы также не даёте тем, кто работает над `ShippingForm`, добавить к нему [ненужные зависимости](/learn/removing-effect-dependencies). Со временем большинство эффектов приложения окажутся в пользовательских хуках.

<DeepDive>

#### Сосредоточьте пользовательские хуки на конкретных высокоуровневых задачах {/*keep-your-custom-hooks-focused-on-concrete-high-level-use-cases*/}

Начните с выбора имени пользовательского хука. Если трудно подобрать понятное имя, возможно, эффект слишком тесно связан с остальной логикой компонента и пока не готов к извлечению.

В идеале имя должно быть настолько ясным, чтобы даже человек, который редко пишет код, мог догадаться, что делает пользовательский хук, что принимает и что возвращает:

* ✅ `useData(url)`
* ✅ `useImpressionLog(eventName, extraData)`
* ✅ `useChatRoom(options)`

При синхронизации с внешней системой имя пользовательского хука может быть более техническим и использовать термины, характерные для этой системы. Это приемлемо, если специалисту по этой системе имя будет понятно:

* ✅ `useMediaQuery(query)`
* ✅ `useSocket(url)`
* ✅ `useIntersectionObserver(ref, options)`

**Пусть пользовательские хуки решают конкретные высокоуровневые задачи.** Не создавайте и не используйте пользовательские хуки «жизненного цикла», которые служат заменой или удобной обёрткой над API `useEffect`:

* 🔴 `useMount(fn)`
* 🔴 `useEffectOnce(fn)`
* 🔴 `useUpdateEffect(fn)`

Например, этот хук `useMount` пытается гарантировать, что код выполнится только «при монтировании»:

```js {4-5,14-15}
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // 🔴 Avoid: using custom "lifecycle" Hooks
  useMount(() => {
    const connection = createConnection({ roomId, serverUrl });
    connection.connect();

    post('/analytics/event', { eventName: 'visit_chat' });
  });
  // ...
}

// 🔴 Avoid: creating custom "lifecycle" Hooks
function useMount(fn) {
  useEffect(() => {
    fn();
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'fn'
}
```

**Пользовательские хуки «жизненного цикла», вроде `useMount`, плохо вписываются в модель React.** Например, в этом фрагменте есть ошибка: он не «реагирует» на изменения `roomId` или `serverUrl`, но линтер не предупредит об этом, поскольку проверяет только прямые вызовы `useEffect`. О вашем хуке он ничего не знает.

Если пишете эффект, начните напрямую с API React:

```js
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // ✅ Good: two raw Effects separated by purpose

  useEffect(() => {
    const connection = createConnection({ serverUrl, roomId });
    connection.connect();
    return () => connection.disconnect();
  }, [serverUrl, roomId]);

  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_chat', roomId });
  }, [roomId]);

  // ...
}
```

Затем при желании извлеките пользовательские хуки для различных высокоуровневых задач:

```js
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // ✅ Great: custom Hooks named after their purpose
  useChatRoom({ serverUrl, roomId });
  useImpressionLog('visit_chat', { roomId });
  // ...
}
```

**Хороший пользовательский хук делает вызывающий код декларативнее, ограничивая доступные действия.** Например, `useChatRoom(options)` может только подключаться к комнате чата, а `useImpressionLog(eventName, extraData)` — отправлять в аналитику данные о показе. Если API пользовательского хука не ограничивает сценарии использования и слишком абстрактно, со временем оно, скорее всего, принесёт больше проблем, чем решит.

</DeepDive>

### Пользовательские хуки помогают перейти к более удачным шаблонам {/*custom-hooks-help-you-migrate-to-better-patterns*/}

Эффекты — это [«лазейка»](/learn/escape-hatches): они нужны, когда требуется «выйти за пределы React» и нет более подходящего встроенного решения. Со временем команда React стремится свести число эффектов в приложениях к минимуму, добавляя более конкретные решения для конкретных задач. Если обернуть эффекты в пользовательские хуки, обновлять код при появлении таких решений будет проще.

Вернёмся к этому примеру:

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js active
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

</Sandpack>

В примере `useOnlineStatus` реализован с помощью пары [`useState`](/reference/react/useState) и [`useEffect`.](/reference/react/useEffect) Но это не лучшее возможное решение: в нём не учтён ряд крайних случаев. Например, предполагается, что при монтировании компонента `isOnline` уже равно `true`, хотя сеть могла отключиться заранее. Можно проверить это с помощью API браузера [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine), но его прямое использование не сработает на сервере при генерации исходного HTML. Короче говоря, этот код можно улучшить.

В React есть специальный API [`useSyncExternalStore`](/reference/react/useSyncExternalStore), который решает все эти проблемы. Вот хук `useOnlineStatus`, переписанный с использованием этого нового API:

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js active
import { useSyncExternalStore } from 'react';

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine, // How to get the value on the client
    () => true // How to get the value on the server
  );
}

```

</Sandpack>

Обратите внимание: **для этого перехода не пришлось менять компоненты**:

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  // ...
}

function SaveButton() {
  const isOnline = useOnlineStatus();
  // ...
}
```

Это ещё одна причина, по которой часто полезно оборачивать эффекты в пользовательские хуки:

1. Вы явно задаёте поток данных в эффекты и из них.
2. Компоненты сосредоточены на намерении, а не на конкретном устройстве эффектов.
3. С появлением новых возможностей React вы сможете удалить эффекты, не меняя компоненты.

Как и в случае с [дизайн-системой,](https://uxdesign.cc/everything-you-need-to-know-about-design-systems-54b109851969) может быть полезно начать извлекать распространённые шаблоны из компонентов приложения в пользовательские хуки. Так код компонентов будет сосредоточен на намерении, а вам не придётся часто писать низкоуровневые эффекты. Сообщество React поддерживает множество отличных пользовательских хуков.

<DeepDive>

#### Появится ли встроенное решение React для получения данных? {/*will-react-provide-any-built-in-solution-for-data-fetching*/}

Сейчас с помощью API [`use`](/reference/react/use#streaming-data-from-server-to-client) данные можно читать во время рендеринга, передав в `use` объект [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise):

```js {1,4,11}
import { use, Suspense } from "react";

function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>Here is the message: {messageContent}</p>;
}

export function MessageContainer({ messagePromise }) {
  return (
    <Suspense fallback={<p>⌛Downloading message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}
```

Мы всё ещё прорабатываем детали, но ожидаем, что в будущем получение данных будет выглядеть так:

```js {1,4,6}
import { use } from 'react';

function ShippingForm({ country }) {
  const cities = use(fetch(`/api/cities?country=${country}`));
  const [city, setCity] = useState(null);
  const areas = city ? use(fetch(`/api/areas?city=${city}`)) : null;
  // ...
```

Если в приложении использовать пользовательские хуки вроде `useData` выше, переход на рекомендуемый в будущем подход потребует меньше изменений, чем при ручном написании обычных эффектов в каждом компоненте. Но старый подход продолжит нормально работать, поэтому, если вам удобно писать обычные эффекты, можно продолжать это делать.

</DeepDive>

### Существует несколько способов решения {/*there-is-more-than-one-way-to-do-it*/}

Допустим, вы хотите *с нуля* реализовать анимацию плавного появления с помощью API браузера [`requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame). Можно начать с эффекта, настраивающего цикл анимации. На каждом кадре можно менять прозрачность узла DOM, на который вы [ссылаетесь с помощью ref](/learn/manipulating-the-dom-with-refs), пока она не достигнет `1`. Начальный вариант кода может выглядеть так:

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';

function Welcome() {
  const ref = useRef(null);

  useEffect(() => {
    const duration = 1000;
    const node = ref.current;

    let startTime = performance.now();
    let frameId = null;

    function onFrame(now) {
      const timePassed = now - startTime;
      const progress = Math.min(timePassed / duration, 1);
      onProgress(progress);
      if (progress < 1) {
        // We still have more frames to paint
        frameId = requestAnimationFrame(onFrame);
      }
    }

    function onProgress(progress) {
      node.style.opacity = progress;
    }

    function start() {
      onProgress(0);
      startTime = performance.now();
      frameId = requestAnimationFrame(onFrame);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      startTime = null;
      frameId = null;
    }

    start();
    return () => stop();
  }, []);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

Чтобы компонент читался проще, можно извлечь логику в пользовательский хук `useFadeIn`:

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js
import { useEffect } from 'react';

export function useFadeIn(ref, duration) {
  useEffect(() => {
    const node = ref.current;

    let startTime = performance.now();
    let frameId = null;

    function onFrame(now) {
      const timePassed = now - startTime;
      const progress = Math.min(timePassed / duration, 1);
      onProgress(progress);
      if (progress < 1) {
        // We still have more frames to paint
        frameId = requestAnimationFrame(onFrame);
      }
    }

    function onProgress(progress) {
      node.style.opacity = progress;
    }

    function start() {
      onProgress(0);
      startTime = performance.now();
      frameId = requestAnimationFrame(onFrame);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      startTime = null;
      frameId = null;
    }

    start();
    return () => stop();
  }, [ref, duration]);
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

Можно оставить код `useFadeIn` как есть, а можно провести дополнительный рефакторинг. Например, извлечь настройку цикла анимации из `useFadeIn` в отдельный пользовательский хук `useAnimationLoop`:

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useFadeIn(ref, duration) {
  const [isRunning, setIsRunning] = useState(true);

  useAnimationLoop(isRunning, (timePassed) => {
    const progress = Math.min(timePassed / duration, 1);
    ref.current.style.opacity = progress;
    if (progress === 1) {
      setIsRunning(false);
    }
  });
}

function useAnimationLoop(isRunning, drawFrame) {
  const onFrame = useEffectEvent(drawFrame);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const startTime = performance.now();
    let frameId = null;

    function tick(now) {
      const timePassed = now - startTime;
      onFrame(timePassed);
      frameId = requestAnimationFrame(tick);
    }

    tick();
    return () => cancelAnimationFrame(frameId);
  }, [isRunning]);
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

Но это необязательно. Как и в случае с обычными функциями, вы сами решаете, где провести границы между частями кода. Можно выбрать совсем другой подход: вместо хранения логики в эффекте перенести большую часть императивной логики в [класс JavaScript:](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js active
import { useState, useEffect } from 'react';
import { FadeInAnimation } from './animation.js';

export function useFadeIn(ref, duration) {
  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(duration);
    return () => {
      animation.stop();
    };
  }, [ref, duration]);
}
```

```js src/animation.js
export class FadeInAnimation {
  constructor(node) {
    this.node = node;
  }
  start(duration) {
    this.duration = duration;
    this.onProgress(0);
    this.startTime = performance.now();
    this.frameId = requestAnimationFrame(() => this.onFrame());
  }
  onFrame() {
    const timePassed = performance.now() - this.startTime;
    const progress = Math.min(timePassed / this.duration, 1);
    this.onProgress(progress);
    if (progress === 1) {
      this.stop();
    } else {
      // We still have more frames to paint
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onProgress(progress) {
    this.node.style.opacity = progress;
  }
  stop() {
    cancelAnimationFrame(this.frameId);
    this.startTime = null;
    this.frameId = null;
    this.duration = 0;
  }
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

Эффекты позволяют связывать React с внешними системами. Чем больше координации нужно между эффектами (например, для последовательного запуска нескольких анимаций), тем разумнее полностью вынести эту логику из эффектов и хуков, как в песочнице выше. Извлечённый код сам становится «внешней системой». Тогда эффекты остаются простыми: им нужно лишь отправлять сообщения системе, вынесенной за пределы React.

В примерах выше предполагается, что логику плавного появления нужно написать на JavaScript. Но именно эту анимацию гораздо проще и эффективнее реализовать с помощью обычной [CSS-анимации:](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations/Using_CSS_animations)

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import './welcome.css';

function Welcome() {
  return (
    <h1 className="welcome">
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```css src/styles.css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
```

```css src/welcome.css active
.welcome {
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);

  animation: fadeIn 1000ms;
}

@keyframes fadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

```

</Sandpack>

Иногда хук вообще не нужен!

<Recap>

- Пользовательские хуки позволяют использовать одну логику в разных компонентах.
- Имена пользовательских хуков должны начинаться с `use`, за которым следует заглавная буква.
- Пользовательские хуки позволяют делиться логикой с состоянием, но не самим состоянием.
- Реактивные значения можно передавать из одного хука в другой; они остаются актуальными.
- Хуки запускаются повторно при каждом повторном рендеринге компонента.
- Код пользовательских хуков, как и код компонента, должен быть чистым.
- Оборачивайте полученные пользовательским хуком обработчики событий в события эффекта.
- Не создавайте пользовательские хуки вроде `useMount`. Задавайте им конкретное назначение.
- Вы сами решаете, где и как проводить границы между частями кода.

</Recap>

<Challenges>

#### Извлеките хук `useCounter` {/*extract-a-usecounter-hook*/}

Этот компонент использует переменную состояния и эффект, чтобы отображать число, увеличивающееся каждую секунду. Извлеките эту логику в пользовательский хук `useCounter`. Компонент `Counter` должен выглядеть точно так:

```js
export default function Counter() {
  const count = useCounter();
  return <h1>Seconds passed: {count}</h1>;
}
```

Нужно написать пользовательский хук в файле `useCounter.js` и импортировать его в `App.js`.

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
// Write your custom Hook in this file!
```

</Sandpack>

<Solution>

Ваш код должен выглядеть так:

<Sandpack>

```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter();
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return count;
}
```

</Sandpack>

Обратите внимание: `App.js` больше не нужно импортировать `useState` или `useEffect`.

</Solution>

#### Сделайте задержку счётчика настраиваемой {/*make-the-counter-delay-configurable*/}

В этом примере есть переменная состояния `delay`, которую меняет ползунок, но её значение не используется. Передайте значение `delay` своему пользовательскому хуку `useCounter` и измените хук `useCounter` так, чтобы он использовал переданное значение `delay` вместо жёстко заданных `1000` мс.

<Sandpack>

```js
import { useState } from 'react';
import { useCounter } from './useCounter.js';

export default function Counter() {
  const [delay, setDelay] = useState(1000);
  const count = useCounter();
  return (
    <>
      <label>
        Tick duration: {delay} ms
        <br />
        <input
          type="range"
          value={delay}
          min="10"
          max="2000"
          onChange={e => setDelay(Number(e.target.value))}
        />
      </label>
      <hr />
      <h1>Ticks: {count}</h1>
    </>
  );
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return count;
}
```

</Sandpack>

<Solution>

Передайте `delay` в хук с помощью `useCounter(delay)`. Затем внутри хука используйте `delay` вместо жёстко заданного значения `1000`. Добавьте `delay` в зависимости эффекта. Так при изменении `delay` интервал будет сбрасываться.

<Sandpack>

```js
import { useState } from 'react';
import { useCounter } from './useCounter.js';

export default function Counter() {
  const [delay, setDelay] = useState(1000);
  const count = useCounter(delay);
  return (
    <>
      <label>
        Tick duration: {delay} ms
        <br />
        <input
          type="range"
          value={delay}
          min="10"
          max="2000"
          onChange={e => setDelay(Number(e.target.value))}
        />
      </label>
      <hr />
      <h1>Ticks: {count}</h1>
    </>
  );
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
  return count;
}
```

</Sandpack>

</Solution>

#### Извлеките `useInterval` из `useCounter` {/*extract-useinterval-out-of-usecounter*/}

Сейчас пользовательский хук `useCounter` выполняет две задачи: настраивает интервал и увеличивает переменную состояния при каждом его срабатывании. Вынесите настройку интервала в отдельный хук `useInterval`. Он должен принимать два аргумента: функцию `onTick` и `delay`. После этого реализация `useCounter` должна выглядеть так:

```js
export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

Напишите `useInterval` в файле `useInterval.js` и импортируйте его в `useCounter.js`.

<Sandpack>

```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter(1000);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
  return count;
}
```

```js src/useInterval.js
// Write your Hook here!
```

</Sandpack>

<Solution>

Логика внутри `useInterval` должна настраивать интервал и очищать его. Больше ничего делать не нужно.

<Sandpack>

```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter(1000);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js active
import { useEffect } from 'react';

export function useInterval(onTick, delay) {
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => clearInterval(id);
  }, [onTick, delay]);
}
```

</Sandpack>

Обратите внимание: в этом решении есть небольшая проблема, которую вы исправите в следующем задании.

</Solution>

#### Исправьте сбрасывающийся интервал {/*fix-a-resetting-interval*/}

В этом примере есть *два* отдельных интервала.

Компонент `App` вызывает `useCounter`, который вызывает `useInterval` и обновляет счётчик каждую секунду. Но `App` *также* вызывает `useInterval`, чтобы случайным образом менять цвет фона страницы каждые две секунды.

По какой-то причине функция обратного вызова для смены фона страницы не запускается. Добавьте логирование внутрь `useInterval`:

```js {2,5}
  useEffect(() => {
    console.log('✅ Setting up an interval with delay ', delay)
    const id = setInterval(onTick, delay);
    return () => {
      console.log('❌ Clearing an interval with delay ', delay)
      clearInterval(id);
    };
  }, [onTick, delay]);
```

Совпадают ли сообщения в журнале с вашими ожиданиями? Если некоторые эффекты, кажется, без необходимости повторно синхронизируются, можете определить, какая зависимость это вызывает? Можно ли [удалить эту зависимость](/learn/removing-effect-dependencies) из эффекта?

После исправления фон страницы должен обновляться каждые две секунды.

<Hint>

Похоже, хук `useInterval` принимает обработчик события как аргумент. Можно ли обернуть его так, чтобы он не становился зависимостью эффекта?

</Hint>

<Sandpack>

```js
import { useCounter } from './useCounter.js';
import { useInterval } from './useInterval.js';

export default function Counter() {
  const count = useCounter(1000);

  useInterval(() => {
    const randomColor = `hsla(${Math.random() * 360}, 100%, 50%, 0.2)`;
    document.body.style.backgroundColor = randomColor;
  }, 2000);

  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js
import { useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useInterval(onTick, delay) {
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => {
      clearInterval(id);
    };
  }, [onTick, delay]);
}
```

</Sandpack>

<Solution>

Внутри `useInterval` оберните функцию обратного вызова тика в событие эффекта, как вы уже делали [выше на этой странице.](/learn/reusing-logic-with-custom-hooks#passing-event-handlers-to-custom-hooks)

Так `onTick` можно будет не указывать среди зависимостей эффекта. Эффект не будет повторно синхронизироваться при каждом рендеринге компонента, поэтому интервал смены фона не будет сбрасываться каждую секунду, так и не успев сработать.

После этого оба интервала работают ожидаемо и не мешают друг другу:

<Sandpack>

```js
import { useCounter } from './useCounter.js';
import { useInterval } from './useInterval.js';

export default function Counter() {
  const count = useCounter(1000);

  useInterval(() => {
    const randomColor = `hsla(${Math.random() * 360}, 100%, 50%, 0.2)`;
    document.body.style.backgroundColor = randomColor;
  }, 2000);

  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js active
import { useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useInterval(callback, delay) {
  const onTick = useEffectEvent(callback);
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => clearInterval(id);
  }, [delay]);
}
```

</Sandpack>

</Solution>

#### Реализуйте движение с задержкой {/*implement-a-staggering-movement*/}

В этом примере хук `usePointerPosition()` отслеживает текущее положение указателя. Перемещайте курсор или палец в области предпросмотра и смотрите, как за ним следует красная точка. Её положение сохранено в переменной `pos1`.

На самом деле отображаются пять (!) разных красных точек. Вы их не видите, потому что сейчас все они расположены в одной точке. Это и нужно исправить. Реализуйте движение с задержкой: каждая точка должна «следовать» по траектории предыдущей. Например, если быстро двигать курсор, первая точка должна сразу следовать за ним, вторая — с небольшой задержкой следовать за первой, третья — за второй и так далее.

Реализуйте пользовательский хук `useDelayedValue`. Сейчас он возвращает переданное ему значение `value`. Вместо этого он должен возвращать значение, которое было актуальным `delay` миллисекунд назад. Для этого могут понадобиться состояние и эффект.

После реализации `useDelayedValue` точки должны двигаться одна за другой.

<Hint>

Внутри пользовательского хука нужно хранить `delayedValue` как переменную состояния. При изменении `value` нужно запускать эффект, который обновит `delayedValue` по истечении `delay`. Может пригодиться вызов `setTimeout`.

Нужна ли этому эффекту очистка? Почему?

</Hint>

<Sandpack>

```js
import { usePointerPosition } from './usePointerPosition.js';

function useDelayedValue(value, delay) {
  // TODO: Implement this Hook
  return value;
}

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos3, 50);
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

```css
body { min-height: 300px; }
```

</Sandpack>

<Solution>

Вот рабочая версия. Храните `delayedValue` в переменной состояния. При обновлении `value` эффект планирует таймер, который обновит `delayedValue`. Поэтому `delayedValue` всегда немного «отстаёт» от текущего `value`.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { usePointerPosition } from './usePointerPosition.js';

function useDelayedValue(value, delay) {
  const [delayedValue, setDelayedValue] = useState(value);

  useEffect(() => {
    setTimeout(() => {
      setDelayedValue(value);
    }, delay);
  }, [value, delay]);

  return delayedValue;
}

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos3, 50);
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

```css
body { min-height: 300px; }
```

</Sandpack>

Обратите внимание: этому эффекту очистка *не нужна*. Если вызвать `clearTimeout` в функции очистки, при каждом изменении `value` будет сбрасываться уже запланированный таймер. Чтобы движение оставалось непрерывным, нужно, чтобы сработали все таймеры.

</Solution>

</Challenges>
