---
title: 'Удаление зависимостей эффектов'
---

<Intro>

Когда вы пишете эффект, линтер проверяет, включили ли вы в список зависимостей все реактивные значения (например, пропсы и состояние), которые эффект читает. Это помогает эффекту синхронизироваться с актуальными пропсами и состоянием компонента. Ненужные зависимости могут привести к слишком частому запуску эффекта или даже бесконечному циклу. Следуйте этому руководству, чтобы проверить эффекты и удалить ненужные зависимости.

</Intro>

<YouWillLearn>

- Как исправлять бесконечные циклы зависимостей эффектов
- Что делать, если вы хотите удалить зависимость
- Как читать значение в эффекте, не «реагируя» на него
- Как и почему следует избегать зависимостей-объектов и зависимостей-функций
- Чем опасно отключение проверки зависимостей линтером и что делать вместо этого

</YouWillLearn>

## Зависимости должны соответствовать коду {/*dependencies-should-match-the-code*/}

Когда вы пишете эффект, сначала укажите, как [начать и прекратить](/learn/lifecycle-of-reactive-effects#the-lifecycle-of-an-effect) нужное действие:

```js {5-7}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  	// ...
}
```

Затем, если оставить список зависимостей эффекта пустым (`[]`), линтер подскажет правильные зависимости:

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
  }, []); // <-- Fix the mistake here!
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

Добавьте зависимости, указанные линтером:

```js {6}
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

[Эффекты «реагируют» на реактивные значения.](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) Поскольку `roomId` — реактивное значение (оно может измениться при повторном рендеринге), линтер проверяет, указали ли вы его в зависимостях. Если значение `roomId` изменится, React повторно синхронизирует эффект. Благодаря этому соединение чата остаётся открытым для выбранной комнаты и «реагирует» на раскрывающийся список:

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

### Чтобы удалить зависимость, докажите, что она не нужна {/*to-remove-a-dependency-prove-that-its-not-a-dependency*/}

Обратите внимание: выбрать зависимости эффекта нельзя. В списке зависимостей должны быть указаны все <CodeStep step={2}>реактивные значения</CodeStep>, которые используются в коде эффекта. Список определяется окружающим кодом:

```js [[2, 3, "roomId"], [2, 5, "roomId"], [2, 8, "roomId"]]
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) { // This is a reactive value
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads that reactive value
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ So you must specify that reactive value as a dependency of your Effect
  // ...
}
```

[К реактивным значениям](/learn/lifecycle-of-reactive-effects#all-variables-declared-in-the-component-body-are-reactive) относятся пропсы, а также все переменные и функции, объявленные непосредственно внутри компонента. `roomId` — реактивное значение, поэтому удалить его из списка зависимостей нельзя. Линтер этого не позволит:

```js {8}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'roomId'
  // ...
}
```

И будет прав! Поскольку `roomId` может измениться со временем, такой код приведёт к ошибке.

**Чтобы удалить зависимость, «докажите» линтеру, что её *не нужно* указывать.** Например, перенесите `roomId` за пределы компонента и тем самым докажите, что значение нереактивно и не меняется при повторных рендерингах:

```js {2,9}
const serverUrl = 'https://localhost:1234';
const roomId = 'music'; // Not a reactive value anymore

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
}
```

Теперь `roomId` не является реактивным значением (и не может измениться при повторном рендеринге), поэтому указывать его в зависимостях не нужно:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'music';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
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

Теперь можно задать [пустой список зависимостей (`[]`).](/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means). Ваш эффект *действительно* больше не зависит от реактивных значений, поэтому его *не нужно* запускать снова при изменении пропсов или состояния компонента.

### Чтобы изменить зависимости, измените код {/*to-change-the-dependencies-change-the-code*/}

Возможно, вы заметили закономерность:

1. Сначала вы **меняете код** эффекта или способ объявления реактивных значений.
2. Затем следуете подсказкам линтера и изменяете зависимости, чтобы они **соответствовали новому коду.**
3. Если список зависимостей вас не устраивает, **вернитесь к первому шагу** и снова измените код.

Последний шаг важен. **Если вы хотите изменить зависимости, сначала измените окружающий код.** Список зависимостей можно считать [списком всех реактивных значений, используемых в коде эффекта.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) Вы не *выбираете*, что добавить в список. Список *описывает* ваш код. Чтобы изменить список зависимостей, измените код.

Это может напоминать решение уравнения. Вы начинаете с цели (например, удалить зависимость) и ищете код, который позволит её достичь. Не всем нравится решать уравнения; то же можно сказать и о написании эффектов! К счастью, ниже приведён список распространённых приёмов.

<Pitfall>

В существующем коде могут встречаться эффекты с отключённой проверкой линтера, например:

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

**Когда зависимости не соответствуют коду, риск ошибок очень высок.** Отключая линтер, вы «обманываете» React насчёт значений, от которых зависит эффект.

Вместо этого используйте описанные ниже приёмы.

</Pitfall>

<DeepDive>

#### Чем так опасно отключать проверку зависимостей? {/*why-is-suppressing-the-dependency-linter-so-dangerous*/}

Отключение линтера приводит к крайне неочевидным ошибкам, которые трудно найти и исправить. Вот пример:

<Sandpack>

```js {expectedErrors: {'react-compiler': [14]}}
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  function onTick() {
	setCount(count + increment);
  }

  useEffect(() => {
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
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

Допустим, вы хотели запускать эффект «только при монтировании». Вы прочитали, что для этого нужен [пустой список зависимостей (`[]`)](/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means), решили проигнорировать линтер и принудительно указали `[]`.

Счётчик должен был увеличиваться каждую секунду на значение, задаваемое двумя кнопками. Но, «солгав» React, что эффект ни от чего не зависит, вы заставили его навсегда использовать функцию `onTick` из первого рендеринга. [Во время того рендеринга](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time) значение `count` было равно `0`, а `increment` — `1`. Поэтому `onTick` из первого рендеринга каждую секунду вызывает `setCount(0 + 1)`, и на экране всегда отображается `1`. Такие ошибки ещё труднее исправлять, если они затрагивают несколько компонентов.

Всегда есть решение лучше, чем игнорирование линтера! Чтобы исправить этот код, добавьте `onTick` в список зависимостей. (Чтобы интервал при этом задавался только один раз, [сделайте `onTick` событием эффекта.](/learn/separating-events-from-effects#reading-latest-props-and-state-with-effect-events))

**Рекомендуем считать ошибку линтера зависимостей ошибкой компиляции. Если не отключать проверку, таких ошибок не возникнет.** На этой странице описаны альтернативы для этого и других случаев.

</DeepDive>

## Удаление ненужных зависимостей {/*removing-unnecessary-dependencies*/}

Каждый раз, когда вы обновляете список зависимостей эффекта в соответствии с кодом, проверьте, имеет ли смысл повторный запуск эффекта при изменении каждой из них. Иногда ответ — «нет»:

* Возможно, при разных условиях нужно повторно выполнять *разные части* эффекта.
* Возможно, нужно только прочитать *последнее значение* зависимости, а не «реагировать» на его изменения.
* Возможно, зависимость слишком часто меняется *непреднамеренно*, потому что это объект или функция.

Чтобы найти подходящее решение, ответьте на несколько вопросов об эффекте. Разберём их по порядку.

### Не следует ли перенести этот код в обработчик события? {/*should-this-code-move-to-an-event-handler*/}

Для начала подумайте, должен ли этот код вообще быть эффектом.

Представьте форму. При отправке вы задаёте переменной состояния `submitted` значение `true`. Нужно отправить POST-запрос и показать уведомление. Вы поместили эту логику в эффект, который «реагирует» на то, что `submitted` стало равно `true`:

```js {6-8}
function Form() {
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) {
      // 🔴 Avoid: Event-specific logic inside an Effect
      post('/api/register');
      showNotification('Successfully registered!');
    }
  }, [submitted]);

  function handleSubmit() {
    setSubmitted(true);
  }

  // ...
}
```

Позже вы захотели оформлять уведомление в соответствии с текущей темой и прочитали её значение. Поскольку `theme` объявлена в теле компонента, это реактивное значение, поэтому вы добавили его в зависимости:

```js {3,9,11}
function Form() {
  const [submitted, setSubmitted] = useState(false);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    if (submitted) {
      // 🔴 Avoid: Event-specific logic inside an Effect
      post('/api/register');
      showNotification('Successfully registered!', theme);
    }
  }, [submitted, theme]); // ✅ All dependencies declared

  function handleSubmit() {
    setSubmitted(true);
  }

  // ...
}
```

Так вы внесли ошибку. Представьте, что вы отправили форму, а потом переключились между тёмной и светлой темами. Значение `theme` изменится, эффект запустится снова и повторно покажет то же уведомление!

**Проблема в том, что этот код изначально не должен был быть эффектом.** POST-запрос и уведомление нужны в ответ на *отправку формы* — конкретное взаимодействие. Чтобы запускать код в ответ на конкретное взаимодействие, поместите его непосредственно в соответствующий обработчик события:

```js {6-7}
function Form() {
  const theme = useContext(ThemeContext);

  function handleSubmit() {
    // ✅ Good: Event-specific logic is called from event handlers
    post('/api/register');
    showNotification('Successfully registered!', theme);
  }

  // ...
}
```

Теперь код находится в обработчике события, а значит, не является реактивным и запускается только при отправке формы пользователем. Подробнее о том, [как выбирать между обработчиками событий и эффектами](/learn/separating-events-from-effects#reactive-values-and-reactive-logic) и [как удалять ненужные эффекты.](/learn/you-might-not-need-an-effect)

### Не выполняет ли эффект несколько несвязанных задач? {/*is-your-effect-doing-several-unrelated-things*/}

Затем спросите себя, не выполняет ли эффект несколько несвязанных задач.

Представьте форму доставки, в которой пользователь выбирает город и район. Вы получаете с сервера список `cities` в зависимости от выбранной страны (`country`) и показываете его в раскрывающемся списке:

```js
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  const [city, setCity] = useState(null);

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
  }, [country]); // ✅ All dependencies declared

  // ...
```

Это хороший пример [получения данных в эффекте.](/learn/you-might-not-need-an-effect#fetching-data) Вы синхронизируете состояние `cities` с сетью на основе пропса `country`. Обработчик события не подойдёт: данные нужно получать сразу после отображения `ShippingForm` и при каждом изменении `country`, независимо от того, какое взаимодействие вызвало это изменение.

Теперь добавим второй список для районов выбранного города `city`, который должен получать `areas`. Возможно, вы начнёте с того, что добавите в тот же эффект ещё один вызов `fetch` для списка районов:

```js {15-24,28}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    // 🔴 Avoid: A single Effect synchronizes two independent processes
    if (city) {
      fetch(`/api/areas?city=${city}`)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setAreas(json);
          }
        });
    }
    return () => {
      ignore = true;
    };
  }, [country, city]); // ✅ All dependencies declared

  // ...
```

Но теперь эффект использует переменную состояния `city`, поэтому `city` пришлось добавить в список зависимостей. Это привело к проблеме: при выборе другого города эффект запустится снова и вызовет `fetchCities(country)`. В результате список городов будет без необходимости загружаться многократно.

**Проблема в том, что этот код синхронизирует две разные, не связанные друг с другом вещи:**

1. Состояние `cities` нужно синхронизировать с сетью на основе пропса `country`.
1. Состояние `areas` нужно синхронизировать с сетью на основе состояния `city`.

Разделите логику на два эффекта, каждый из которых реагирует на тот пропс или состояние, с которым его нужно синхронизировать:

```js {19-33}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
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
  }, [country]); // ✅ All dependencies declared

  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);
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
  }, [city]); // ✅ All dependencies declared

  // ...
```

Теперь первый эффект запускается повторно только при изменении `country`, а второй — при изменении `city`. Вы разделили эффекты по назначению: две разные вещи синхронизируются двумя разными эффектами. У каждого эффекта свой список зависимостей, поэтому они не будут непреднамеренно запускать друг друга.

Итоговый код длиннее исходного, но разделить эффекты всё равно правильно. [Каждый эффект должен представлять отдельный процесс синхронизации.](/learn/lifecycle-of-reactive-effects#each-effect-represents-a-separate-synchronization-process) В этом примере удаление одного эффекта не нарушает логику другого. Значит, они *синхронизируют разные вещи*, и их полезно разделить. Если вас беспокоит повторение кода, улучшите его, [вынеся повторяющуюся логику в пользовательский хук.](/learn/reusing-logic-with-custom-hooks#when-to-use-custom-hooks)

### Читаете ли вы состояние, чтобы вычислить следующее состояние? {/*are-you-reading-some-state-to-calculate-the-next-state*/}

Этот эффект обновляет переменную состояния `messages`, создавая новый массив при каждом получении сообщения:

```js {2,6-8}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages([...messages, receivedMessage]);
    });
    // ...
```

Он использует `messages`, чтобы [создать новый массив](/learn/updating-arrays-in-state) из всех существующих сообщений и добавить в конец новое. Но поскольку `messages` — реактивное значение, которое читает эффект, его необходимо указать в зависимостях:

```js {7,10}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages([...messages, receivedMessage]);
    });
    return () => connection.disconnect();
  }, [roomId, messages]); // ✅ All dependencies declared
  // ...
```

А добавление `messages` в зависимости создаёт проблему.

При каждом получении сообщения вызов `setMessages()` повторно рендерит компонент с новым массивом `messages`, содержащим полученное сообщение. Но поскольку эффект теперь зависит от `messages`, синхронизация эффекта тоже запускается снова. Таким образом, каждое новое сообщение будет переподключать чат. Пользователям это вряд ли понравится!

Чтобы исправить проблему, не читайте `messages` в эффекте. Вместо этого передайте в `setMessages` [функцию обновления](/reference/react/useState#updating-state-based-on-the-previous-state):

```js {7,10}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

**Обратите внимание: теперь эффект вообще не читает переменную `messages`.** Достаточно передать функцию обновления, например `msgs => [...msgs, receivedMessage]`. React [добавит функцию обновления в очередь](/learn/queueing-a-series-of-state-updates) и передаст ей аргумент `msgs` во время следующего рендеринга. Поэтому эффекту больше не нужно зависеть от `messages`. Благодаря этому исправлению получение сообщения в чате больше не приводит к переподключению.

### Нужно ли читать значение, не «реагируя» на его изменения? {/*do-you-want-to-read-a-value-without-reacting-to-its-changes*/}

Предположим, при получении нового сообщения нужно воспроизводить звук, если `isMuted` не равно `true`:

```js {3,10-12}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
      if (!isMuted) {
        playSound();
      }
    });
    // ...
```

Поскольку эффект теперь использует `isMuted`, его нужно добавить в зависимости:

```js {10,15}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
      if (!isMuted) {
        playSound();
      }
    });
    return () => connection.disconnect();
  }, [roomId, isMuted]); // ✅ All dependencies declared
  // ...
```

Проблема в том, что при каждом изменении `isMuted` (например, при нажатии переключателя звука) эффект будет синхронизироваться заново и переподключаться к чату. Это не то поведение, которое нужно пользователю! (В этом примере отключение линтера тоже не поможет: тогда `isMuted` «застрянет» со старым значением.)

Чтобы исправить проблему, вынесите из эффекта логику, которая не должна быть реактивной. Вы не хотите, чтобы эффект «реагировал» на изменения `isMuted`. [Перенесите эту нереактивную часть логики в событие эффекта:](/learn/separating-events-from-effects#declaring-an-effect-event)

```js {1,7-12,18,21}
import { useState, useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  const onMessage = useEffectEvent(receivedMessage => {
    setMessages(msgs => [...msgs, receivedMessage]);
    if (!isMuted) {
      playSound();
    }
  });

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

События эффектов позволяют разделить эффект на реактивные части (которые должны «реагировать» на реактивные значения вроде `roomId` и их изменения) и нереактивные части (которые только читают актуальные значения, как `onMessage`, читающая `isMuted`). **Теперь `isMuted` читается внутри события эффекта, поэтому его не нужно добавлять в зависимости эффекта.** В результате чат не будет переподключаться при включении и выключении звука, и исходная проблема будет решена!

#### Обёртывание обработчика события, полученного через пропс {/*wrapping-an-event-handler-from-the-props*/}

Похожая проблема может возникнуть, когда компонент получает обработчик события через пропс:

```js {1,8,11}
function ChatRoom({ roomId, onReceiveMessage }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onReceiveMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId, onReceiveMessage]); // ✅ All dependencies declared
  // ...
```

Предположим, что родительский компонент при каждом рендеринге передаёт *новую* функцию `onReceiveMessage`:

```js {3-5}
<ChatRoom
  roomId={roomId}
  onReceiveMessage={receivedMessage => {
    // ...
  }}
/>
```

Поскольку `onReceiveMessage` — зависимость, эффект будет повторно синхронизироваться после каждого рендеринга родительского компонента. Это приведёт к переподключению чата. Чтобы исправить проблему, оберните вызов в событие эффекта:

```js {4-6,12,15}
function ChatRoom({ roomId, onReceiveMessage }) {
  const [messages, setMessages] = useState([]);

  const onMessage = useEffectEvent(receivedMessage => {
    onReceiveMessage(receivedMessage);
  });

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

События эффектов не являются реактивными, поэтому указывать их в зависимостях не нужно. В результате чат больше не будет переподключаться, даже если родитель при каждом рендеринге передаёт новую функцию.

#### Разделение реактивного и нереактивного кода {/*separating-reactive-and-non-reactive-code*/}

В этом примере нужно регистрировать посещение при каждом изменении `roomId`. В запись следует включить текущее `notificationCount`, но изменение `notificationCount` *не должно* само по себе приводить к новой записи о посещении.

Решение то же: вынести нереактивный код в событие эффекта:

```js {2-4,7}
function Chat({ roomId, notificationCount }) {
  const onVisit = useEffectEvent(visitedRoomId => {
    logVisit(visitedRoomId, notificationCount);
  });

  useEffect(() => {
    onVisit(roomId);
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

Логика должна реагировать на `roomId`, поэтому `roomId` читается внутри эффекта. Но изменение `notificationCount` не должно добавлять запись о посещении, поэтому `notificationCount` читается внутри события эффекта. [Подробнее о чтении последних пропсов и состояния в эффектах с помощью событий эффектов.](/learn/separating-events-from-effects#reading-latest-props-and-state-with-effect-events)

### Не меняется ли реактивное значение непреднамеренно? {/*does-some-reactive-value-change-unintentionally*/}

Иногда вы действительно хотите, чтобы эффект «реагировал» на определённое значение, но оно меняется чаще, чем вам нужно, и это изменение может не означать реальных изменений с точки зрения пользователя. Например, в теле компонента вы создаёте объект `options`, а затем читаете его внутри эффекта:

```js {3-6,9}
function ChatRoom({ roomId }) {
  // ...
  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    // ...
```

Этот объект объявлен в теле компонента, поэтому он является [реактивным значением.](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) Когда вы читаете реактивное значение в эффекте, его нужно объявить зависимостью. Так эффект будет «реагировать» на его изменения:

```js {3,6}
  // ...
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ All dependencies declared
  // ...
```

Важно добавить его в зависимости! Например, так при изменении `roomId` эффект переподключится к чату с новыми `options`. Но в коде выше есть ещё одна проблема. Чтобы увидеть её, введите текст в поле песочницы ниже и следите за консолью:

<Sandpack>

```js {expectedErrors: {'react-compiler': [10]}}
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  // Temporarily disable the linter to demonstrate the problem
  // eslint-disable-next-line react-hooks/exhaustive-deps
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

В песочнице поле ввода обновляет только переменную состояния `message`. С точки зрения пользователя это не должно влиять на соединение с чатом. Но при каждом изменении `message` компонент рендерится заново. При повторном рендеринге весь код внутри компонента запускается с начала.

При каждом повторном рендеринге компонента `ChatRoom` заново создаётся объект `options`. React видит, что новый `options` — *другой объект*, а не `options`, созданный при предыдущем рендеринге. Поэтому он повторно синхронизирует эффект (зависящий от `options`), и чат переподключается при вводе текста.

**Эта проблема касается только объектов и функций. В JavaScript каждый вновь созданный объект и каждая вновь созданная функция считаются отличными от остальных. Не имеет значения, что их содержимое может быть одинаковым!**

```js {7-8}
// During the first render
const options1 = { serverUrl: 'https://localhost:1234', roomId: 'music' };

// During the next render
const options2 = { serverUrl: 'https://localhost:1234', roomId: 'music' };

// These are two different objects!
console.log(Object.is(options1, options2)); // false
```

**Зависимости-объекты и зависимости-функции могут приводить к более частой синхронизации эффекта, чем нужно.**

Поэтому по возможности старайтесь не использовать объекты и функции в качестве зависимостей эффектов. Попробуйте перенести их за пределы компонента, внутрь эффекта или извлечь из них примитивные значения.

#### Перенос статических объектов и функций за пределы компонента {/*move-static-objects-and-functions-outside-your-component*/}

Если объект не зависит от пропсов и состояния, его можно перенести за пределы компонента:

```js {1-4,13}
const options = {
  serverUrl: 'https://localhost:1234',
  roomId: 'music'
};

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
```

Так вы «доказываете» линтеру, что значение нереактивно. Оно не может измениться из-за повторного рендеринга, поэтому не должно быть зависимостью. Теперь повторный рендеринг `ChatRoom` не приведёт к повторной синхронизации эффекта.

То же самое работает для функций:

```js {1-6,12}
function createOptions() {
  return {
    serverUrl: 'https://localhost:1234',
    roomId: 'music'
  };
}

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
```

Поскольку `createOptions` объявлена за пределами компонента, она не является реактивным значением. Поэтому её не нужно указывать в зависимостях эффекта, и она никогда не вызовет повторную синхронизацию.

#### Перенос динамических объектов и функций внутрь эффекта {/*move-dynamic-objects-and-functions-inside-your-effect*/}

Если объект зависит от реактивного значения, которое может измениться при повторном рендеринге (например, от пропса `roomId`), перенести его *за пределы* компонента нельзя. Но можно перенести создание объекта *внутрь* кода эффекта:

```js {7-10,11,14}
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
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

Теперь `options` объявлен внутри эффекта и больше не является его зависимостью. Единственное используемое эффектом реактивное значение — `roomId`. Поскольку `roomId` — не объект и не функция, можно быть уверенным, что он не будет отличаться *непреднамеренно*. В JavaScript числа и строки сравниваются по содержимому:

```js {7-8}
// During the first render
const roomId1 = 'music';

// During the next render
const roomId2 = 'music';

// These two strings are the same!
console.log(Object.is(roomId1, roomId2)); // true
```

После этого исправления чат больше не переподключается при редактировании поля:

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

Но при изменении `roomId` в раскрывающемся списке чат переподключается — как и ожидалось.

То же можно сделать с функциями:

```js {7-12,14}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    function createOptions() {
      return {
        serverUrl: serverUrl,
        roomId: roomId
      };
    }

    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

Внутри эффекта можно объявлять собственные функции, объединяющие части логики. Если объявить их *внутри* эффекта, они не будут реактивными значениями и их не понадобится указывать в зависимостях.

#### Чтение примитивных значений из объектов {/*read-primitive-values-from-objects*/}

Иногда объект приходит через пропсы:

```js {1,5,8}
function ChatRoom({ options }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ All dependencies declared
  // ...
```

Здесь есть риск, что родительский компонент создаёт объект во время рендеринга:

```js {3-6}
<ChatRoom
  roomId={roomId}
  options={{
    serverUrl: serverUrl,
    roomId: roomId
  }}
/>
```

Из-за этого эффект будет переподключаться при каждом рендеринге родителя. Чтобы исправить проблему, прочитайте данные из объекта *за пределами* эффекта и не используйте объекты или функции в зависимостях:

```js {4,7-8,12}
function ChatRoom({ options }) {
  const [message, setMessage] = useState('');

  const { roomId, serverUrl } = options;
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
  // ...
```

Код становится немного повторяющимся: сначала значения извлекаются из объекта за пределами эффекта, а затем объект с теми же значениями создаётся внутри эффекта. Зато теперь явно видно, от каких данных *на самом деле* зависит эффект. Если родительский компонент случайно пересоздаст объект `options`, чат не переподключится. Но если `options.roomId` или `options.serverUrl` действительно изменятся, переподключение произойдёт.

#### Вычисление примитивных значений из функций {/*calculate-primitive-values-from-functions*/}

Тот же подход подходит для функций. Например, родительский компонент передаёт функцию:

```js {3-8}
<ChatRoom
  roomId={roomId}
  getOptions={() => {
    return {
      serverUrl: serverUrl,
      roomId: roomId
    };
  }}
/>
```

Чтобы не делать её зависимостью (и не вызывать переподключение при каждом рендеринге), вызовите функцию за пределами эффекта. Так вы получите значения `roomId` и `serverUrl`, которые не являются объектами и которые можно читать внутри эффекта:

```js {1,4}
function ChatRoom({ getOptions }) {
  const [message, setMessage] = useState('');

  const { roomId, serverUrl } = getOptions();
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
  // ...
```

Это работает только с [чистыми](/learn/keeping-components-pure) функциями, которые безопасно вызывать во время рендеринга. Если функция является обработчиком события, но вы не хотите, чтобы её изменения повторно синхронизировали эффект, [оберните её в событие эффекта.](#do-you-want-to-read-a-value-without-reacting-to-its-changes)

<Recap>

- Зависимости всегда должны соответствовать коду.
- Если список зависимостей вас не устраивает, измените код.
- Отключение линтера приводит к очень запутанным ошибкам — всегда избегайте этого.
- Чтобы удалить зависимость, нужно «доказать» линтеру, что она не нужна.
- Если код должен запускаться в ответ на конкретное взаимодействие, перенесите его в обработчик события.
- Если разные части эффекта должны запускаться по разным причинам, разделите его на несколько эффектов.
- Если нужно обновить состояние на основе его предыдущего значения, передайте функцию обновления.
- Если нужно прочитать последнее значение, не «реагируя» на него, вынесите событие эффекта из эффекта.
- В JavaScript объекты и функции считаются разными, если созданы в разное время.
- Старайтесь не использовать объекты и функции в зависимостях. Переносите их за пределы компонента или внутрь эффекта.

</Recap>

<Challenges>

#### Исправление сбрасывающегося интервала {/*fix-a-resetting-interval*/}

Этот эффект запускает интервал, срабатывающий каждую секунду. Вы заметили странное поведение: кажется, интервал уничтожается и создаётся заново при каждом срабатывании. Исправьте код так, чтобы интервал не создавался заново постоянно.

<Hint>

Кажется, код эффекта зависит от `count`. Можно ли обойтись без этой зависимости? Должен существовать способ обновлять состояние `count` на основе предыдущего значения, не добавляя его в зависимости.

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('✅ Creating an interval');
    const id = setInterval(() => {
      console.log('⏰ Interval tick');
      setCount(count + 1);
    }, 1000);
    return () => {
      console.log('❌ Clearing an interval');
      clearInterval(id);
    };
  }, [count]);

  return <h1>Counter: {count}</h1>
}
```

</Sandpack>

<Solution>

Внутри эффекта нужно увеличить состояние `count` на `count + 1`. Но тогда эффект зависит от `count`, который меняется при каждом срабатывании, поэтому интервал и создаётся заново каждый раз.

Чтобы решить эту проблему, воспользуйтесь [функцией обновления](/reference/react/useState#updating-state-based-on-the-previous-state) и напишите `setCount(c => c + 1)` вместо `setCount(count + 1)`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('✅ Creating an interval');
    const id = setInterval(() => {
      console.log('⏰ Interval tick');
      setCount(c => c + 1);
    }, 1000);
    return () => {
      console.log('❌ Clearing an interval');
      clearInterval(id);
    };
  }, []);

  return <h1>Counter: {count}</h1>
}
```

</Sandpack>

Теперь вместо чтения `count` внутри эффекта вы передаёте React инструкцию `c => c + 1` («увеличить это число!»). React применит её при следующем рендеринге. Поскольку эффект больше не читает значение `count`, список его зависимостей можно оставить пустым (`[]`). Это не позволяет эффекту создавать интервал заново при каждом срабатывании.

</Solution>

#### Исправление повторно запускающейся анимации {/*fix-a-retriggering-animation*/}

В этом примере при нажатии «Показать» постепенно появляется приветствие. Анимация длится секунду. При нажатии «Удалить» приветствие сразу исчезает. Логика появления реализована в файле `animation.js` как обычный JavaScript-[цикл анимации.](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame) Менять эту логику не нужно — считайте её сторонней библиотекой. Эффект создаёт экземпляр `FadeInAnimation` для DOM-узла, а затем вызывает `start(duration)` или `stop()`, чтобы управлять анимацией. Значение `duration` задаётся ползунком. Передвиньте его и посмотрите, как меняется анимация.

Код работает, но поведение нужно изменить. Сейчас перемещение ползунка, который управляет переменной состояния `duration`, запускает анимацию заново. Измените код так, чтобы эффект не «реагировал» на переменную `duration`. При нажатии «Показать» эффект должен использовать текущее значение `duration` на ползунке. Но одно лишь перемещение ползунка не должно повторно запускать анимацию.

<Hint>

Есть ли в эффекте строка кода, которая не должна быть реактивной? Как перенести нереактивный код из эффекта?

</Hint>

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useEffectEvent } from 'react';
import { FadeInAnimation } from './animation.js';

function Welcome({ duration }) {
  const ref = useRef(null);

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(duration);
    return () => {
      animation.stop();
    };
  }, [duration]);

  return (
    <h1
      ref={ref}
      style={{
        opacity: 0,
        color: 'white',
        padding: 50,
        textAlign: 'center',
        fontSize: 50,
        backgroundImage: 'radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%)'
      }}
    >
      Welcome
    </h1>
  );
}

export default function App() {
  const [duration, setDuration] = useState(1000);
  const [show, setShow] = useState(false);

  return (
    <>
      <label>
        <input
          type="range"
          min="100"
          max="3000"
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
        />
        <br />
        Fade in duration: {duration} ms
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome duration={duration} />}
    </>
  );
}
```

```js src/animation.js
export class FadeInAnimation {
  constructor(node) {
    this.node = node;
  }
  start(duration) {
    this.duration = duration;
    if (this.duration === 0) {
      // Jump to end immediately
      this.onProgress(1);
    } else {
      this.onProgress(0);
      // Start animating
      this.startTime = performance.now();
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onFrame() {
    const timePassed = performance.now() - this.startTime;
    const progress = Math.min(timePassed / this.duration, 1);
    this.onProgress(progress);
    if (progress < 1) {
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
```

</Sandpack>

<Solution>

Эффект должен читать последнее значение `duration`, но не должен «реагировать» на изменения `duration`. `duration` используется для запуска анимации, а сам запуск не является реактивным действием. Вынесите эту нереактивную строку кода в событие эффекта и вызовите эту функцию из эффекта.

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { FadeInAnimation } from './animation.js';
import { useEffectEvent } from 'react';

function Welcome({ duration }) {
  const ref = useRef(null);

  const onAppear = useEffectEvent(animation => {
    animation.start(duration);
  });

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    onAppear(animation);
    return () => {
      animation.stop();
    };
  }, []);

  return (
    <h1
      ref={ref}
      style={{
        opacity: 0,
        color: 'white',
        padding: 50,
        textAlign: 'center',
        fontSize: 50,
        backgroundImage: 'radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%)'
      }}
    >
      Welcome
    </h1>
  );
}

export default function App() {
  const [duration, setDuration] = useState(1000);
  const [show, setShow] = useState(false);

  return (
    <>
      <label>
        <input
          type="range"
          min="100"
          max="3000"
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
        />
        <br />
        Fade in duration: {duration} ms
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome duration={duration} />}
    </>
  );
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
    if (progress < 1) {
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
```

</Sandpack>

События эффектов, например `onAppear`, не реактивны, поэтому внутри них можно читать `duration`, не запуская анимацию повторно.

</Solution>

#### Исправление переподключающегося чата {/*fix-a-reconnecting-chat*/}

В этом примере при каждом нажатии «Переключить тему» чат переподключается. Почему это происходит? Исправьте ошибку, чтобы чат переподключался только при редактировании URL сервера или выборе другой комнаты.

Считайте `chat.js` внешней сторонней библиотекой: можно посмотреть её API, но редактировать этот файл нельзя.

<Hint>

Есть несколько способов это исправить, но в итоге нужно избежать использования объекта в качестве зависимости.

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
      <ChatRoom options={options} />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ options }) {
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]);

  return <h1>Welcome to the {options.roomId} room!</h1>;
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

</Sandpack>

<Solution>

Эффект запускается снова, потому что зависит от объекта `options`. Объекты могут непреднамеренно пересоздаваться, поэтому по возможности не используйте их как зависимости эффектов.

Самое простое исправление — прочитать `roomId` и `serverUrl` непосредственно перед эффектом и сделать эффект зависимым от этих примитивных значений (которые не могут непреднамеренно измениться). Внутри эффекта создайте объект и передайте его в `createConnection`:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
      <ChatRoom options={options} />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ options }) {
  const { roomId, serverUrl } = options;
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return <h1>Welcome to the {options.roomId} room!</h1>;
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

</Sandpack>

Ещё лучше заменить объект-пропс `options` более конкретными пропсами `roomId` и `serverUrl`:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
        serverUrl={serverUrl}
      />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ roomId, serverUrl }) {
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return <h1>Welcome to the {roomId} room!</h1>;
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

</Sandpack>

Использование примитивных пропсов там, где это возможно, упростит оптимизацию компонентов в будущем.

</Solution>

#### Исправление переподключающегося чата — ещё раз {/*fix-a-reconnecting-chat-again*/}

В этом примере подключение к чату может быть зашифрованным или незашифрованным. Переключите флажок и посмотрите, как меняются сообщения в консоли при включении и выключении шифрования. Попробуйте сменить комнату, а затем переключить тему. При подключении к комнате чата каждые несколько секунд приходят новые сообщения. Убедитесь, что их цвет соответствует выбранной теме.

В этом примере чат переподключается при каждой попытке сменить тему. Исправьте это. После исправления смена темы не должна переподключать чат, но изменение настройки шифрования или смена комнаты должны.

Не меняйте код в `chat.js`. Остальной код можно менять, если поведение останется прежним. Например, может помочь изменение передаваемых пропсов.

<Hint>

Вы передаёте две функции: `onMessage` и `createConnection`. Обе заново создаются при каждом рендеринге `App`. Каждый раз они считаются новыми значениями, поэтому повторно запускают эффект.

Одна из этих функций — обработчик события. Знаете ли вы способ вызвать обработчик события из эффекта, не «реагируя» на новое значение функции-обработчика? Он пригодился бы здесь!

Другая функция нужна только для передачи состояния импортированному методу API. Действительно ли она необходима? Какие данные нужно передать по существу? Возможно, импорты придётся переместить из `App.js` в `ChatRoom.js`.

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

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';
import { showNotification } from './notifications.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <label>
        <input
          type="checkbox"
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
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
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
        createConnection={() => {
          const options = {
            serverUrl: 'https://localhost:1234',
            roomId: roomId
          };
          if (isEncrypted) {
            return createEncryptedConnection(options);
          } else {
            return createUnencryptedConnection(options);
          }
        }}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function ChatRoom({ roomId, createConnection, onMessage }) {
  useEffect(() => {
    const connection = createConnection();
    connection.on('message', (msg) => onMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [createConnection, onMessage]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ 🔐 Connecting to "' + roomId + '" room... (encrypted)');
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
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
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

export function createUnencryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ Connecting to "' + roomId + '" room (unencrypted)...');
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
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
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
label, button { display: block; margin-bottom: 5px; }
```

</Sandpack>

<Solution>

Правильных решений несколько; вот один из возможных вариантов.

В исходном примере переключение темы приводило к созданию и передаче новых функций `onMessage` и `createConnection`. Поскольку эффект зависел от этих функций, чат переподключался при каждом переключении темы.

Чтобы исправить проблему с `onMessage`, оберните её в событие эффекта:

```js {1,2,6}
export default function ChatRoom({ roomId, createConnection, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    // ...
```

В отличие от пропса `onMessage`, событие эффекта `onReceiveMessage` не реактивно. Поэтому его не нужно указывать в зависимостях. В результате изменения `onMessage` не приведут к переподключению чата.

То же самое нельзя сделать с `createConnection`, поскольку она *должна* быть реактивной. Эффект должен запускаться снова, когда пользователь переключается между зашифрованным и незашифрованным соединением или выбирает другую комнату. Но поскольку `createConnection` — функция, проверить, действительно ли изменились прочитанные ею данные, нельзя. Вместо передачи `createConnection` из компонента `App` передайте исходные значения `roomId` и `isEncrypted`:

```js {2-3}
      <ChatRoom
        roomId={roomId}
        isEncrypted={isEncrypted}
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
      />
```

Теперь функцию `createConnection` можно переместить *внутрь* эффекта, вместо того чтобы передавать её из `App`:

```js {1-4,6,10-20}
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
      if (isEncrypted) {
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }
    // ...
```

После этих двух изменений эффект больше не зависит от значений-функций:

```js {1,8,10,21}
export default function ChatRoom({ roomId, isEncrypted, onMessage }) { // Reactive values
  const onReceiveMessage = useEffectEvent(onMessage); // Not reactive

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId // Reading a reactive value
      };
      if (isEncrypted) { // Reading a reactive value
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }

    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]); // ✅ All dependencies declared
```

В результате чат переподключается только при изменении чего-то значимого — `roomId` или `isEncrypted`:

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

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

import { showNotification } from './notifications.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <label>
        <input
          type="checkbox"
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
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
        isEncrypted={isEncrypted}
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
      if (isEncrypted) {
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }

    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ 🔐 Connecting to "' + roomId + '" room... (encrypted)');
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
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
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

export function createUnencryptedConnection({ serverUrl, roomId }) {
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
      console.log('✅ Connecting to "' + roomId + '" room (unencrypted)...');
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
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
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
label, button { display: block; margin-bottom: 5px; }
```

</Sandpack>

</Solution>

</Challenges>
