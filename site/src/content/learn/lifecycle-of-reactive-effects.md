---
title: Жизненный цикл реактивных эффектов
---

<Intro>

Жизненный цикл эффектов отличается от жизненного цикла компонентов. Компоненты могут монтироваться, обновляться или размонтироваться. Эффект может делать только две вещи: начинать синхронизацию чего-либо, а позже прекращать её. Если эффект зависит от пропсов и состояния, которые со временем меняются, этот цикл может повториться несколько раз. В React есть правило линтера, которое проверяет, правильно ли вы указали зависимости эффекта. Благодаря этому эффект остаётся синхронизирован с актуальными пропсами и состоянием.

</Intro>

<YouWillLearn>

- Чем жизненный цикл эффекта отличается от жизненного цикла компонента
- Как рассматривать каждый эффект отдельно
- Когда и почему эффекту нужно повторно синхронизироваться
- Как определяются зависимости эффекта
- Что означает, что значение реактивно
- Что означает пустой массив зависимостей
- Как React проверяет зависимости с помощью линтера
- Что делать, если вы не согласны с линтером

</YouWillLearn>

## Жизненный цикл эффекта {/*the-lifecycle-of-an-effect*/}

Все компоненты React проходят один и тот же жизненный цикл:

- Компонент _монтируется_, когда его добавляют на экран.
- Компонент _обновляется_, когда получает новые пропсы или состояние, обычно в ответ на взаимодействие.
- Компонент _размонтируется_, когда его удаляют с экрана.

**Так удобно думать о компонентах, но _не_ об эффектах.** Вместо этого рассматривайте каждый эффект независимо от жизненного цикла компонента. Эффект описывает, как [синхронизировать внешнюю систему](/learn/synchronizing-with-effects) с текущими пропсами и состоянием. По мере изменения кода синхронизация может требоваться чаще или реже.

Чтобы показать это, рассмотрим эффект, подключающий компонент к серверу чата:

```js
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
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

Тело эффекта описывает, как **начать синхронизацию:**

```js {2-3}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

Функция очистки, возвращаемая эффектом, описывает, как **прекратить синхронизацию:**

```js {5}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

Интуитивно можно подумать, что React **начинает синхронизацию** при монтировании компонента, а **прекращает** при его размонтировании. Но это ещё не всё! Иногда требуется **несколько раз начать и прекратить синхронизацию**, пока компонент остаётся смонтированным.

Разберёмся, _зачем_ это нужно, _когда_ происходит и _как_ управлять таким поведением.

<Note>

Некоторые эффекты вовсе не возвращают функцию очистки. [Чаще всего](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development) её стоит возвращать, но если этого не сделать, React будет вести себя так, будто вы вернули пустую функцию очистки.

</Note>

### Почему синхронизацию может понадобиться выполнять повторно {/*why-synchronization-may-need-to-happen-more-than-once*/}

Представьте, что компонент `ChatRoom` получает пропс `roomId`, который пользователь выбирает в раскрывающемся списке. Допустим, сначала пользователь выбирает комнату `"general"` в качестве `roomId`. Приложение отображает комнату чата `"general"`:

```js {3}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId /* "general" */ }) {
  // ...
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

После отображения интерфейса React запускает эффект, чтобы **начать синхронизацию.** Компонент подключается к комнате `"general"`:

```js {3,4}
function ChatRoom({ roomId /* "general" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "general" room
    connection.connect();
    return () => {
      connection.disconnect(); // Disconnects from the "general" room
    };
  }, [roomId]);
  // ...
```

Пока всё хорошо.

Позже пользователь выбирает в списке другую комнату, например `"travel"`. Сначала React обновляет интерфейс:

```js {1}
function ChatRoom({ roomId /* "travel" */ }) {
  // ...
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

Подумайте, что должно произойти дальше. В интерфейсе пользователь видит выбранной комнату `"travel"`. Но эффект, запущенный ранее, всё ещё подключён к комнате `"general"`. **Пропс `roomId` изменился, поэтому прежнее действие эффекта (подключение к `"general"`) больше не соответствует интерфейсу.**

Теперь React должен сделать две вещи:

1. Прекратить синхронизацию со старым `roomId` (отключиться от комнаты `"general"`).
2. Начать синхронизацию с новым `roomId` (подключиться к комнате `"travel"`).

**К счастью, вы уже объяснили React, как сделать и то и другое!** Тело эффекта описывает начало синхронизации, а функция очистки — её прекращение. Теперь React нужно лишь вызвать их в правильном порядке и с правильными пропсами и состоянием. Посмотрим, как именно это происходит.

### Как React повторно синхронизирует эффект {/*how-react-re-synchronizes-your-effect*/}

Вспомним: компонент `ChatRoom` получил новое значение пропса `roomId`. Раньше это было `"general"`, а теперь — `"travel"`. React нужно повторно синхронизировать эффект, чтобы подключить компонент к другой комнате.

Чтобы **прекратить синхронизацию**, React вызовет функцию очистки, которую эффект вернул после подключения к комнате `"general"`. Поскольку тогда `roomId` был равен `"general"`, функция очистки отключается от комнаты `"general"`:

```js {6}
function ChatRoom({ roomId /* "general" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "general" room
    connection.connect();
    return () => {
      connection.disconnect(); // Disconnects from the "general" room
    };
    // ...
```

Затем React запустит эффект, заданный во время текущего рендеринга. Теперь `roomId` равен `"travel"`, поэтому эффект **начнёт синхронизацию** с комнатой чата `"travel"` — до тех пор, пока не будет вызвана и его функция очистки:

```js {3,4}
function ChatRoom({ roomId /* "travel" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "travel" room
    connection.connect();
    // ...
```

Теперь подключение соответствует комнате, выбранной пользователем в интерфейсе. Проблема предотвращена!

При каждом повторном рендеринге компонента с другим значением `roomId` эффект будет синхронизироваться повторно. Например, пользователь меняет `roomId` с `"travel"` на `"music"`. React снова **прекратит синхронизацию**, вызвав функцию очистки (и отключившись от `"travel"`), а затем **начнёт синхронизацию заново**, выполнив тело эффекта с новым пропсом `roomId` (и подключившись к `"music"`).

Наконец, пользователь переходит на другой экран, и `ChatRoom` размонтируется. Подключение больше не нужно. React в последний раз **прекратит синхронизацию** эффекта и отключится от комнаты чата `"music"`.

### Взгляд со стороны эффекта {/*thinking-from-the-effects-perspective*/}

Повторим произошедшее с точки зрения компонента `ChatRoom`:

1. `ChatRoom` смонтировался со значением `roomId` `"general"`.
1. `ChatRoom` обновился: `roomId` стал равен `"travel"`.
1. `ChatRoom` обновился: `roomId` стал равен `"music"`.
1. `ChatRoom` размонтировался.

На каждом этапе жизненного цикла компонента эффект делал разное:

1. Эффект подключился к комнате `"general"`.
1. Эффект отключился от `"general"` и подключился к `"travel"`.
1. Эффект отключился от `"travel"` и подключился к `"music"`.
1. Эффект отключился от `"music"`.

А теперь посмотрим на произошедшее с точки зрения самого эффекта:

```js
  useEffect(() => {
    // Your Effect connected to the room specified with roomId...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      // ...until it disconnected
      connection.disconnect();
    };
  }, [roomId]);
```

Структура этого кода помогает увидеть последовательность не пересекающихся друг с другом периодов:

1. Эффект был подключён к комнате `"general"` (до отключения).
1. Эффект был подключён к комнате `"travel"` (до отключения).
1. Эффект был подключён к комнате `"music"` (до отключения).

Раньше мы рассматривали происходящее с точки зрения компонента. Это наводило на мысль, что эффекты — «обратные вызовы» или «события жизненного цикла», запускаемые в конкретный момент, например «после рендеринга» или «перед размонтированием». Такой подход быстро усложняет рассуждения, поэтому его лучше избегать.

**Вместо этого сосредоточьтесь на одном цикле начала и остановки за раз. Неважно, монтируется, обновляется или размонтируется компонент. Нужно лишь описать, как начать синхронизацию и как её прекратить. Если сделать это хорошо, эффект будет устойчиво работать, сколько бы раз его ни запускали и ни останавливали.**

Это похоже на логику рендеринга, создающую JSX: при её написании вы не думаете, монтируется компонент или обновляется. Вы описываете, что должно быть на экране, а React [разбирается с остальным.](/learn/reacting-to-input-with-state)

### Как React проверяет, что эффект можно синхронизировать повторно {/*how-react-verifies-that-your-effect-can-re-synchronize*/}

Вот пример, с которым можно поэкспериментировать. Нажмите «Открыть чат», чтобы смонтировать компонент `ChatRoom`:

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

Обратите внимание: при первом монтировании компонента вы увидите три сообщения в журнале:

1. `✅ Connecting to "general" room at https://localhost:1234...` *(только в режиме разработки)*
1. `❌ Disconnected from "general" room at https://localhost:1234.` *(только в режиме разработки)*
1. `✅ Connecting to "general" room at https://localhost:1234...`

Первые два сообщения появляются только в режиме разработки. Там React всегда один раз перемонтирует каждый компонент.

**В режиме разработки React проверяет, можно ли повторно синхронизировать эффект, принудительно делая это сразу.** Это похоже на то, как если бы вы несколько раз подряд открыли и закрыли дверь, проверяя замок. В режиме разработки React дополнительно запускает и останавливает эффект, чтобы проверить, [правильно ли вы реализовали очистку.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

На практике чаще всего эффект повторно синхронизируется, когда меняются используемые им данные. В песочнице выше измените выбранную комнату чата. При изменении `roomId` эффект повторно синхронизируется.

Бывают и более необычные случаи, когда повторная синхронизация необходима. Например, попробуйте изменить `serverUrl` в песочнице, пока чат открыт. Обратите внимание: эффект повторно синхронизируется в ответ на изменения кода. В будущем React может добавить новые возможности, которым понадобится повторная синхронизация.

### Как React узнаёт, что эффект нужно синхронизировать повторно {/*how-react-knows-that-it-needs-to-re-synchronize-the-effect*/}

Возможно, вы спросите, откуда React узнал, что после изменения `roomId` эффект нужно синхронизировать повторно. Вы сами сообщили ему, что код зависит от `roomId`, указав это значение в [списке зависимостей:](/learn/synchronizing-with-effects#step-2-specify-the-effect-dependencies)

```js {1,3,8}
function ChatRoom({ roomId }) { // The roomId prop may change over time
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads roomId
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]); // So you tell React that this Effect "depends on" roomId
  // ...
```

Вот как это работает:

1. Вы знаете, что `roomId` — пропс, то есть со временем он может измениться.
2. Вы знаете, что эффект читает `roomId` (значит, его логика зависит от значения, которое может измениться позднее).
3. Поэтому вы указали `roomId` в зависимостях эффекта, чтобы он повторно синхронизировался при изменении этого значения.

После каждого повторного рендеринга компонента React проверяет переданный массив зависимостей. Если какое-либо значение в массиве отличается от значения на той же позиции, переданного при предыдущем рендеринге, React повторно синхронизирует эффект.

Например, если во время первого рендеринга вы передали `["general"]`, а при следующем — `["travel"]`, React сравнит `"general"` и `"travel"`. Эти значения различаются (сравнение выполняется с помощью [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)), поэтому React повторно синхронизирует эффект. Если же компонент рендерится снова, но `roomId` не изменился, эффект продолжит поддерживать подключение к той же комнате.

### Каждый эффект описывает отдельный процесс синхронизации {/*each-effect-represents-a-separate-synchronization-process*/}

Не добавляйте в эффект постороннюю логику только потому, что её нужно выполнить одновременно с уже написанным эффектом. Например, предположим, что при посещении комнаты нужно отправить событие аналитики. У вас уже есть эффект с зависимостью `roomId`, и может возникнуть соблазн добавить вызов аналитики туда:

```js {3}
function ChatRoom({ roomId }) {
  useEffect(() => {
    logVisit(roomId);
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]);
  // ...
}
```

Но представьте, что позднее вы добавите этому эффекту ещё одну зависимость, из-за которой понадобится повторно подключаться. Тогда при повторной синхронизации эффект вызовет и `logVisit(roomId)` для той же комнаты, хотя этого не планировалось. Регистрация посещения — **отдельный процесс** от подключения. Оформите их как два отдельных эффекта:

```js {2-4}
function ChatRoom({ roomId }) {
  useEffect(() => {
    logVisit(roomId);
  }, [roomId]);

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    // ...
  }, [roomId]);
  // ...
}
```

**Каждый эффект в коде должен описывать отдельный, независимый процесс синхронизации.**

В примере удаление одного эффекта не нарушит логику другого. Это хороший признак того, что они синхронизируют разные вещи и их правильно разделить. Напротив, если разделить цельный фрагмент логики между несколькими эффектами, код может выглядеть «чище», но станет [сложнее в сопровождении.](/learn/you-might-not-need-an-effect#chains-of-computations) Поэтому нужно думать о том, являются ли процессы отдельными, а не о том, выглядит ли код аккуратнее.

## Эффекты «реагируют» на реактивные значения {/*effects-react-to-reactive-values*/}

Эффект читает две переменные (`serverUrl` и `roomId`), но в качестве зависимости указана только `roomId`:

```js {5,10}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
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

Почему `serverUrl` не нужно указывать в зависимостях?

Потому что `serverUrl` никогда не меняется из-за повторного рендеринга. Он всегда остаётся тем же независимо от того, сколько раз и по какой причине рендерится компонент. Поскольку `serverUrl` не меняется, указывать его как зависимость бессмысленно. Ведь зависимости нужны только тогда, когда значения со временем меняются!

А вот `roomId` при повторном рендеринге может стать другим. **Пропсы, состояние и другие значения, объявленные внутри компонента, реактивны, потому что вычисляются во время рендеринга и участвуют в потоке данных React.**

Если бы `serverUrl` был переменной состояния, он был бы реактивным. Реактивные значения необходимо указывать в зависимостях:

```js {2,5,10}
function ChatRoom({ roomId }) { // Props change over time
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // State may change over time

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Your Effect reads props and state
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]); // So you tell React that this Effect "depends on" on props and state
  // ...
}
```

Добавив `serverUrl` в зависимости, вы гарантируете повторную синхронизацию эффекта после его изменения.

Попробуйте сменить выбранную комнату или изменить URL сервера в этой песочнице:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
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

Каждый раз, когда вы меняете реактивное значение, например `roomId` или `serverUrl`, эффект повторно подключается к серверу чата.

### Что означает эффект с пустым массивом зависимостей {/*what-an-effect-with-empty-dependencies-means*/}

Что изменится, если переместить `serverUrl` и `roomId` за пределы компонента?

```js {1,2}
const serverUrl = 'https://localhost:1234';
const roomId = 'general';

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

Теперь код эффекта не использует *никаких* реактивных значений, поэтому список зависимостей может быть пустым (`[]`).

С точки зрения компонента пустой массив `[]` означает, что эффект подключается к комнате чата только при монтировании компонента и отключается только при размонтировании. (Помните, что в режиме разработки React всё равно [повторно синхронизирует эффект ещё раз](#how-react-verifies-that-your-effect-can-re-synchronize), проверяя вашу логику на прочность.)

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'general';

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom />}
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

Однако если [посмотреть на ситуацию со стороны эффекта,](#thinking-from-the-effects-perspective) думать о монтировании и размонтировании не нужно. Важно, что вы описали, как эффект начинает и прекращает синхронизацию. Сейчас у него нет реактивных зависимостей. Но если когда-нибудь понадобится менять `roomId` или `serverUrl` со временем (и они станут реактивными), код эффекта не изменится. Достаточно будет добавить их в список зависимостей.

### Все переменные, объявленные в теле компонента, реактивны {/*all-variables-declared-in-the-component-body-are-reactive*/}

Реактивны не только пропсы и состояние. Значения, вычисленные на их основе, тоже реактивны. Если пропсы или состояние изменятся, компонент будет рендериться снова, а вычисленные из них значения также могут измениться. Поэтому все переменные из тела компонента, используемые эффектом, должны входить в список его зависимостей.

Предположим, пользователь выбирает сервер чата в раскрывающемся списке, но в настройках также можно задать сервер по умолчанию. Допустим, настройки уже хранятся в [контексте](/learn/scaling-up-with-reducer-and-context), откуда вы читаете `settings`. Теперь вычислите `serverUrl` на основе выбранного сервера из пропсов и сервера по умолчанию:

```js {3,5,10}
function ChatRoom({ roomId, selectedServerUrl }) { // roomId is reactive
  const settings = useContext(SettingsContext); // settings is reactive
  const serverUrl = selectedServerUrl ?? settings.defaultServerUrl; // serverUrl is reactive
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Your Effect reads roomId and serverUrl
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]); // So it needs to re-synchronize when either of them changes!
  // ...
}
```

В этом примере `serverUrl` — обычная переменная, не пропс и не переменная состояния. Но она вычисляется во время рендеринга, поэтому может измениться при повторном рендеринге. Вот почему она реактивна.

**Все значения внутри компонента (включая пропсы, состояние и переменные в теле компонента) реактивны. Любое реактивное значение может измениться при повторном рендеринге, поэтому такие значения нужно указывать в зависимостях эффекта.**

Другими словами, эффекты «реагируют» на все значения из тела компонента.

<DeepDive>

#### Могут ли глобальные или изменяемые значения быть зависимостями? {/*can-global-or-mutable-values-be-dependencies*/}

Изменяемые значения, в том числе глобальные переменные, не реактивны.

**Изменяемое значение вроде [`location.pathname`](https://developer.mozilla.org/en-US/docs/Web/API/Location/pathname) не может быть зависимостью.** Оно может измениться в любой момент вне потока данных рендеринга React. Такое изменение не вызовет повторный рендеринг компонента. Поэтому даже если указать это значение в зависимостях, React *не узнает*, что при его изменении нужно повторно синхронизировать эффект. Кроме того, чтение изменяемых данных во время рендеринга (когда вычисляются зависимости) нарушает правила React и [чистоту рендеринга.](/learn/keeping-components-pure) Вместо этого читайте внешнее изменяемое значение и подписывайтесь на его изменения с помощью [`useSyncExternalStore`.](/learn/you-might-not-need-an-effect#subscribing-to-an-external-store)

**Изменяемое значение вроде [`ref.current`](/reference/react/useRef#reference) и данные, прочитанные из него, тоже не могут быть зависимостями.** Сам объект ref, возвращённый `useRef`, может быть зависимостью, но его свойство `current` намеренно изменяемо. Оно позволяет [отслеживать данные без повторного рендеринга.](/learn/referencing-values-with-refs) Но поскольку изменение не вызывает повторный рендеринг, это значение не реактивно, и React не узнает, когда нужно повторно запускать эффект.

Как вы увидите ниже на этой странице, линтер автоматически проверит такие случаи.

</DeepDive>

### React проверяет, указано ли каждое реактивное значение как зависимость {/*react-verifies-that-you-specified-every-reactive-value-as-a-dependency*/}

Если ваш линтер [настроен для React,](/learn/editor-setup#linting) он проверит, объявлено ли зависимостью каждое реактивное значение, используемое в коде эффекта. Например, здесь линтер сообщит об ошибке, потому что и `roomId`, и `serverUrl` реактивны:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) { // roomId is reactive
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // serverUrl is reactive

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // <-- Something's wrong here!

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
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

Это может выглядеть как ошибка React, но на самом деле React указывает на ошибку в вашем коде. `roomId` и `serverUrl` со временем могут измениться, но при их изменении вы забыли повторно синхронизировать эффект. Даже если пользователь выберет в интерфейсе другие значения, подключение останется связано с исходными `roomId` и `serverUrl`.

Чтобы исправить ошибку, следуйте предложению линтера и укажите `roomId` и `serverUrl` как зависимости эффекта:

```js {9}
function ChatRoom({ roomId }) { // roomId is reactive
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // serverUrl is reactive
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]); // ✅ All dependencies declared
  // ...
}
```

Попробуйте исправление в песочнице выше. Убедитесь, что ошибка линтера исчезла, а чат при необходимости переподключается.

<Note>

В некоторых случаях React знает, что значение никогда не меняется, даже если оно объявлено внутри компонента. Например, функция [`set`](/reference/react/useState#setstate), возвращённая из `useState`, и объект ref, возвращённый [`useRef`](/reference/react/useRef), являются *стабильными* — гарантированно не меняются при повторном рендеринге. Стабильные значения не реактивны, поэтому их можно не добавлять в список. Но добавлять их тоже разрешено: они не меняются, так что это ничего не меняет.

</Note>

### Что делать, если вы не хотите повторной синхронизации {/*what-to-do-when-you-dont-want-to-re-synchronize*/}

В предыдущем примере вы исправили ошибку линтера, добавив `roomId` и `serverUrl` в зависимости.

**Но можно вместо этого «доказать» линтеру, что эти значения не реактивны,** то есть они *не могут* измениться в результате повторного рендеринга. Например, если `serverUrl` и `roomId` не зависят от рендеринга и всегда имеют одинаковые значения, можно переместить их за пределы компонента. Тогда их не нужно будет указывать в зависимостях:

```js {1,2,11}
const serverUrl = 'https://localhost:1234'; // serverUrl is not reactive
const roomId = 'general'; // roomId is not reactive

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

Также их можно переместить *внутрь эффекта*. Они не вычисляются во время рендеринга и поэтому не реактивны:

```js {3,4,10}
function ChatRoom() {
  useEffect(() => {
    const serverUrl = 'https://localhost:1234'; // serverUrl is not reactive
    const roomId = 'general'; // roomId is not reactive
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

**Эффекты — это реактивные блоки кода.** Они повторно синхронизируются при изменении значений, которые читают. В отличие от обработчиков событий, которые запускаются один раз в ответ на взаимодействие, эффекты выполняются всякий раз, когда требуется синхронизация.

**Нельзя «выбирать» зависимости.** В зависимостях должны быть все [реактивные значения](#all-variables-declared-in-the-component-body-are-reactive), которые вы читаете в эффекте. Это проверяет линтер. Иногда так могут возникать проблемы вроде бесконечных циклов и слишком частой повторной синхронизации. Не исправляйте их, отключая линтер! Вместо этого попробуйте следующее:

* **Убедитесь, что эффект описывает отдельный процесс синхронизации.** Если эффект ничего не синхронизирует, [возможно, он не нужен.](/learn/you-might-not-need-an-effect) Если он синхронизирует несколько независимых вещей, [разделите их.](#each-effect-represents-a-separate-synchronization-process)

* **Если нужно прочитать актуальные пропсы или состояние, не «реагируя» на них и не синхронизируя эффект повторно,** разделите эффект на реактивную часть (она останется в эффекте) и нереактивную (её можно извлечь в специальный механизм, называемый _событием эффекта_). [Подробнее об отделении событий от эффектов.](/learn/separating-events-from-effects)

* **Не используйте объекты и функции как зависимости без необходимости.** Если создавать объекты и функции во время рендеринга, а затем читать их в эффекте, они будут меняться при каждом рендеринге. Из-за этого эффект будет синхронизироваться повторно каждый раз. [Подробнее об удалении ненужных зависимостей эффектов.](/learn/removing-effect-dependencies)

<Pitfall>

Линтер — ваш помощник, но его возможности ограничены. Он определяет только то, что зависимости *неправильные*, но не знает, *как лучше* исправить каждый случай. Если линтер предлагает зависимость, а её добавление приводит к циклу, это не означает, что линтер нужно игнорировать. Измените код внутри или вне эффекта, чтобы значение перестало быть реактивным и ему *не нужно было* быть зависимостью.

В существующем коде вы можете встретить эффекты с отключённым линтером, например:

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

На [следующих](/learn/separating-events-from-effects) [страницах](/learn/removing-effect-dependencies) вы узнаете, как исправить такой код, не нарушая правил. Это всегда стоит сделать!

</Pitfall>

<Recap>

- Компоненты могут монтироваться, обновляться и размонтироваться.
- У каждого эффекта свой жизненный цикл, отдельный от окружающего компонента.
- Каждый эффект описывает отдельный процесс синхронизации, который можно *начать* и *прекратить*.
- При написании и чтении эффектов думайте о каждом из них отдельно (как начать и прекратить синхронизацию), а не о жизненном цикле компонента (как он монтируется, обновляется или размонтируется).
- Значения, объявленные внутри тела компонента, реактивны.
- Реактивные значения должны приводить к повторной синхронизации эффекта, поскольку могут со временем меняться.
- Линтер проверяет, указаны ли как зависимости все реактивные значения, используемые эффектом.
- Все ошибки, отмеченные линтером, обоснованы. Код всегда можно исправить, не нарушая правил.

</Recap>

<Challenges>

#### Исправьте переподключение при каждом нажатии клавиши {/*fix-reconnecting-on-every-keystroke*/}

В этом примере компонент `ChatRoom` подключается к комнате чата при монтировании, отключается при размонтировании и переподключается при выборе другой комнаты. Это правильное поведение, его нужно сохранить.

Но есть проблема. Каждый раз, когда вы вводите текст в расположенное внизу поле сообщения, `ChatRoom` также переподключается к чату. (Это заметно, если очистить консоль и печатать в поле.) Исправьте код, чтобы этого не происходило.

<Hint>

Возможно, для эффекта нужно добавить массив зависимостей. Какие зависимости в нём должны быть?

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  });

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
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

<Solution>

У эффекта совсем не было массива зависимостей, поэтому он повторно синхронизировался после каждого рендеринга. Сначала добавьте массив зависимостей. Затем убедитесь, что в нём указаны все реактивные значения, используемые эффектом. Например, `roomId` реактивен, поскольку это пропс, поэтому его нужно добавить. Тогда при выборе другой комнаты чат переподключится. А `serverUrl` объявлен вне компонента, поэтому указывать его в массиве не нужно.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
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

</Solution>

#### Включайте и выключайте синхронизацию {/*switch-synchronization-on-and-off*/}

В этом примере эффект подписывается на событие окна [`pointermove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event), чтобы перемещать по экрану розовую точку. Наведите указатель на область предпросмотра (или коснитесь экрана на мобильном устройстве) и посмотрите, как точка следует за движением.

Есть также флажок. Его переключение меняет переменную состояния `canMove`, но в коде она нигде не используется. Измените код так, чтобы когда `canMove` равно `false` (флажок снят) точка переставала двигаться. После повторного включения флажка (и установки `canMove` в `true`) точка должна снова следовать за движением. Иными словами, возможность точки двигаться должна быть синхронизирована с состоянием флажка.

<Hint>

Нельзя объявлять эффект внутри условия. Но внутри эффекта условия использовать можно!

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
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

<Solution>

Один из вариантов — обернуть вызов `setPosition` в условие `if (canMove) { ... }`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      if (canMove) {
        setPosition({ x: e.clientX, y: e.clientY });
      }
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [canMove]);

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

Другой вариант — поместить в условие `if (canMove) { ... }` логику подписки на событие:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    if (canMove) {
      window.addEventListener('pointermove', handleMove);
      return () => window.removeEventListener('pointermove', handleMove);
    }
  }, [canMove]);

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

В обоих случаях внутри эффекта читается реактивная переменная `canMove`. Поэтому её нужно указать в списке зависимостей эффекта, чтобы он повторно синхронизировался при каждом изменении значения.

</Solution>

#### Найдите ошибку устаревшего значения {/*investigate-a-stale-value-bug*/}

В этом примере розовая точка должна двигаться, когда флажок включён, и останавливаться, когда он выключен. Логика уже реализована: обработчик события `handleMove` проверяет переменную состояния `canMove`.

Однако по какой-то причине значение `canMove` внутри `handleMove` кажется «устаревшим»: оно всегда равно `true`, даже после снятия флажка. Как это возможно? Найдите ошибку в коде и исправьте её.

<Hint>

Если вы видите отключённое правило линтера, удалите это отключение! Обычно ошибка именно там.

</Hint>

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

<Solution>

Проблема исходного кода была в отключённом линтере зависимостей. Если удалить отключение, вы увидите, что эффект зависит от функции `handleMove`. Это логично: `handleMove` объявлена внутри тела компонента, а значит, является реактивным значением. Все реактивные значения необходимо указывать как зависимости, иначе со временем они могут устареть!

Автор исходного кода «солгал» React, заявив, что эффект не зависит (`[]`) ни от каких реактивных значений. Поэтому после изменения `canMove` (и вместе с ним — `handleMove`) React не синхронизировал эффект повторно. Слушателем осталась `handleMove` — функция `handleMove`, созданная при первом рендеринге. Тогда `canMove` был равен `true`, поэтому функция `handleMove` из первого рендеринга всегда видит именно это значение.

**Если никогда не отключать линтер, проблем с устаревшими значениями не возникнет.** Исправить эту ошибку можно несколькими способами, но всегда начинайте с удаления отключения правила линтера. Затем измените код, чтобы устранить ошибку.

Можно заменить зависимости эффекта на `[handleMove]`, но поскольку при каждом рендеринге будет создаваться новая функция, проще вообще удалить массив зависимостей. Тогда эффект будет синхронизироваться повторно после каждого рендеринга:

<Sandpack>

```js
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
  });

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

Это решение работает, но оно неидеально. Если поместить `console.log('Resubscribing')` в эффект, вы увидите, что повторная подписка происходит после каждого рендеринга. Это быстро, но лучше не делать её так часто.

Лучше переместить функцию `handleMove` *внутрь эффекта*. Тогда `handleMove` перестанет быть реактивным значением, и эффекту не придётся зависеть от функции. Вместо этого ему нужно будет зависеть от `canMove`, которую код теперь читает внутри эффекта. Это соответствует желаемому поведению: эффект будет синхронизирован со значением `canMove`.

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      if (canMove) {
        setPosition({ x: e.clientX, y: e.clientY });
      }
    }

    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [canMove]);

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

Попробуйте добавить `console.log('Resubscribing')` в тело эффекта. Теперь повторная подписка происходит только при переключении флажка (когда меняется `canMove`) или изменении кода. Это лучше, чем в предыдущем варианте, где подписка обновлялась каждый раз.

Более общий подход к таким задачам описан в статье [«Отделение событий от эффектов».](/learn/separating-events-from-effects)

</Solution>

#### Исправьте переключение подключения {/*fix-a-connection-switch*/}

В этом примере сервис чата в `chat.js` предоставляет два API: `createEncryptedConnection` и `createUnencryptedConnection`. Корневой компонент `App` позволяет выбрать, использовать ли шифрование, и передаёт соответствующий метод API дочернему компоненту `ChatRoom` через пропс `createConnection`.

Обратите внимание: сначала сообщения в консоли показывают, что подключение не зашифровано. Включите флажок — ничего не произойдёт. Но если после этого сменить комнату, чат переподключится уже с шифрованием (это будет видно по сообщениям в консоли). Это ошибка. Исправьте её так, чтобы переключение флажка тоже приводило к переподключению чата.

<Hint>

Отключение линтера всегда вызывает подозрения. Не скрывает ли оно ошибку?

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        createConnection={isEncrypted ?
          createEncryptedConnection :
          createUnencryptedConnection
        }
      />
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [8]}} src/ChatRoom.js active
import { useEffect } from 'react';

export default function ChatRoom({ roomId, createConnection }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

Если удалить отключение линтера, вы увидите ошибку: пропс `createConnection` — реактивное значение, которое может меняться со временем! (Так и должно быть: при переключении флажка родительский компонент передаёт другое значение пропса `createConnection`.) Поэтому его нужно указать как зависимость. Добавьте его в список, чтобы исправить ошибку:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        createConnection={isEncrypted ?
          createEncryptedConnection :
          createUnencryptedConnection
        }
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';

export default function ChatRoom({ roomId, createConnection }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, createConnection]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

Указывать `createConnection` как зависимость правильно. Но код немного хрупкий: кто-нибудь может изменить компонент `App` так, чтобы передавать в этом пропсе функцию, объявленную прямо в JSX. Тогда при каждом рендеринге `App` её значение будет новым, и эффект может синхронизироваться повторно слишком часто. Чтобы избежать этого, передавайте вниз `isEncrypted`:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        isEncrypted={isEncrypted}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted }) {
  useEffect(() => {
    const createConnection = isEncrypted ?
      createEncryptedConnection :
      createUnencryptedConnection;
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

В этом варианте `App` передаёт булев пропс вместо функции. Внутри эффекта вы сами выбираете, какую функцию использовать. Поскольку `createEncryptedConnection` и `createUnencryptedConnection` объявлены вне компонента, они не реактивны и не нужны в списке зависимостей. Подробнее об этом — в статье [«Удаление зависимостей эффектов».](/learn/removing-effect-dependencies)

</Solution>

#### Заполните цепочку раскрывающихся списков {/*populate-a-chain-of-select-boxes*/}

В этом примере есть два раскрывающихся списка. В первом можно выбрать планету, во втором — место *на этой планете*. Второй список пока не работает. Нужно сделать так, чтобы он показывал места на выбранной планете.

Посмотрите, как работает первый список. Он заполняет состояние `planetList` результатом вызова API `"/planets"`. Идентификатор выбранной планеты хранится в переменной состояния `planetId`. Найдите, куда добавить код, который заполнит `placeList` результатом вызова API `"/planets/" + planetId + "/places"`.

Если всё реализовано верно, выбор планеты заполнит список мест. При смене планеты список мест также изменится.

<Hint>

Если у вас есть два независимых процесса синхронизации, нужны два отдельных эффекта.

</Hint>

<Sandpack>

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export default function Page() {
  const [planetList, setPlanetList] = useState([])
  const [planetId, setPlanetId] = useState('');

  const [placeList, setPlaceList] = useState([]);
  const [placeId, setPlaceId] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchData('/planets').then(result => {
      if (!ignore) {
        console.log('Fetched a list of planets.');
        setPlanetList(result);
        setPlanetId(result[0].id); // Select the first planet
      }
    });
    return () => {
      ignore = true;
    }
  }, []);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '???'} on {planetId || '???'} </p>
    </>
  );
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

Здесь есть два независимых процесса синхронизации:

- Первый список синхронизируется с удалённым списком планет.
- Второй список синхронизируется с удалённым списком мест для текущего `planetId`.

Поэтому их правильно описать двумя разными эффектами. Например:

<Sandpack>

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export default function Page() {
  const [planetList, setPlanetList] = useState([])
  const [planetId, setPlanetId] = useState('');

  const [placeList, setPlaceList] = useState([]);
  const [placeId, setPlaceId] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchData('/planets').then(result => {
      if (!ignore) {
        console.log('Fetched a list of planets.');
        setPlanetList(result);
        setPlanetId(result[0].id); // Select the first planet
      }
    });
    return () => {
      ignore = true;
    }
  }, []);

  useEffect(() => {
    if (planetId === '') {
      // Nothing is selected in the first box yet
      return;
    }

    let ignore = false;
    fetchData('/planets/' + planetId + '/places').then(result => {
      if (!ignore) {
        console.log('Fetched a list of places on "' + planetId + '".');
        setPlaceList(result);
        setPlaceId(result[0].id); // Select the first place
      }
    });
    return () => {
      ignore = true;
    }
  }, [planetId]);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '???'} on {planetId || '???'} </p>
    </>
  );
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

Этот код немного повторяется. Но это не повод объединять логику в один эффект! В таком случае пришлось бы объединить и зависимости обоих эффектов в один список, и при смене планеты пришлось бы заново запрашивать список всех планет. Эффекты не предназначены для повторного использования кода.

Чтобы уменьшить повторение кода, можно извлечь часть логики в пользовательский хук `useSelectOptions`, как показано ниже:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { useSelectOptions } from './useSelectOptions.js';

export default function Page() {
  const [
    planetList,
    planetId,
    setPlanetId
  ] = useSelectOptions('/planets');

  const [
    placeList,
    placeId,
    setPlaceId
  ] = useSelectOptions(planetId ? `/planets/${planetId}/places` : null);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList?.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList?.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '...'} on {planetId || '...'} </p>
    </>
  );
}
```

```js src/useSelectOptions.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export function useSelectOptions(url) {
  const [list, setList] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  useEffect(() => {
    if (url === null) {
      return;
    }

    let ignore = false;
    fetchData(url).then(result => {
      if (!ignore) {
        setList(result);
        setSelectedId(result[0].id);
      }
    });
    return () => {
      ignore = true;
    }
  }, [url]);
  return [list, selectedId, setSelectedId];
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

Посмотрите вкладку `useSelectOptions.js` в песочнице, чтобы понять, как это работает. В идеале большинство эффектов в приложении со временем должны быть заменены пользовательскими хуками — написанными вами или сообществом. Пользовательские хуки скрывают логику синхронизации, поэтому вызывающий их компонент не знает об эффекте. Разрабатывая приложение, вы будете собирать набор таких хуков и в итоге редко станете писать эффекты непосредственно в компонентах.

</Solution>

</Challenges>
