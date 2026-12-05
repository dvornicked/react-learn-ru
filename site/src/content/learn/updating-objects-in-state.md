---
title: Обновление объектов в состоянии
---

<Intro>

В состоянии можно хранить любые значения JavaScript, в том числе объекты. Но не следует напрямую изменять объекты, хранящиеся в состоянии React. Чтобы обновить объект, создайте новый (или скопируйте существующий) и задайте состояние равным этой копии.

</Intro>

<YouWillLearn>

- Как правильно обновлять объект в состоянии React
- Как обновить вложенный объект без мутации
- Что такое неизменяемость и как её не нарушать
- Как сократить повторяющийся код копирования объектов с помощью Immer

</YouWillLearn>

## Что такое мутация? {/*whats-a-mutation*/}

В состоянии можно хранить значения любого типа JavaScript.

```js
const [x, setX] = useState(0);
```

До сих пор вы работали с числами, строками и булевыми значениями. Такие значения JavaScript «неизменяемы»: их нельзя менять, они доступны только для чтения. Чтобы запустить повторный рендеринг и _заменить_ значение:

```js
setX(5);
```

Состояние `x` изменилось с `0` на `5`, но само _число `0`_ не менялось. В JavaScript нельзя изменить встроенные примитивные значения: числа, строки и булевы значения.

Теперь рассмотрим объект в состоянии:

```js
const [position, setPosition] = useState({ x: 0, y: 0 });
```

Технически можно изменить содержимое _самого объекта_. **Это называется мутацией:**

```js
position.x = 5;
```

Хотя объекты в состоянии React технически изменяемы, обращайтесь с ними так, **как будто** они неизменяемы — как с числами, булевыми значениями и строками. Не мутируйте их, а заменяйте.

## Считайте состояние доступным только для чтения {/*treat-state-as-read-only*/}

Иными словами, **считайте любой объект JavaScript, который хранится в состоянии, доступным только для чтения.**

В этом примере объект в состоянии хранит текущие координаты указателя. Красная точка должна перемещаться, когда пользователь касается области предпросмотра или двигает над ней курсор. Но точка остаётся на начальном месте:

<Sandpack>

```js {expectedErrors: {'react-compiler': [11]}}
import { useState } from 'react';

export default function MovingDot() {
  const [position, setPosition] = useState({
    x: 0,
    y: 0
  });
  return (
    <div
      onPointerMove={e => {
        position.x = e.clientX;
        position.y = e.clientY;
      }}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
      }}>
      <div style={{
        position: 'absolute',
        backgroundColor: 'red',
        borderRadius: '50%',
        transform: `translate(${position.x}px, ${position.y}px)`,
        left: -10,
        top: -10,
        width: 20,
        height: 20,
      }} />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }
```

</Sandpack>

Проблема в этой части кода:

```js
onPointerMove={e => {
  position.x = e.clientX;
  position.y = e.clientY;
}}
```

Код изменяет объект `position`, присвоенный во время [предыдущего рендеринга.](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time) Но без вызова функции установки состояния React не знает, что объект изменился. Поэтому React никак не реагирует. Это всё равно что попросить изменить порядок блюд после того, как вы уже поели. В некоторых случаях мутация состояния может сработать, но мы не рекомендуем её использовать. Считайте значение состояния, доступное во время рендеринга, доступным только для чтения.

Чтобы действительно [запустить повторный рендеринг](/learn/state-as-a-snapshot#setting-state-triggers-renders), **создайте *новый* объект и передайте его функции установки состояния:**

```js
onPointerMove={e => {
  setPosition({
    x: e.clientX,
    y: e.clientY
  });
}}
```

Вызовом `setPosition` вы сообщаете React:

* Заменить `position` этим новым объектом.
* Снова отрендерить компонент.

Теперь красная точка следует за указателем, когда вы касаетесь области предпросмотра или наводите на неё курсор:

<Sandpack>

```js
import { useState } from 'react';

export default function MovingDot() {
  const [position, setPosition] = useState({
    x: 0,
    y: 0
  });
  return (
    <div
      onPointerMove={e => {
        setPosition({
          x: e.clientX,
          y: e.clientY
        });
      }}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
      }}>
      <div style={{
        position: 'absolute',
        backgroundColor: 'red',
        borderRadius: '50%',
        transform: `translate(${position.x}px, ${position.y}px)`,
        left: -10,
        top: -10,
        width: 20,
        height: 20,
      }} />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }
```

</Sandpack>

<DeepDive>

#### Локальные мутации допустимы {/*local-mutation-is-fine*/}

Такой код — проблема, потому что он изменяет *существующий* объект в состоянии:

```js
position.x = e.clientX;
position.y = e.clientY;
```

А этот код **совершенно допустим**, поскольку вы мутируете новый объект, который *только что создали*:

```js
const nextPosition = {};
nextPosition.x = e.clientX;
nextPosition.y = e.clientY;
setPosition(nextPosition);
```

На самом деле он полностью эквивалентен следующей записи:

```js
setPosition({
  x: e.clientX,
  y: e.clientY
});
```

Мутация — проблема только тогда, когда вы меняете *существующие* объекты, уже находящиеся в состоянии. Мутировать только что созданный объект можно, потому что на него *пока не ссылается никакой другой код.* Его изменение не повлияет случайно на зависящие от него данные. Это называется «локальной мутацией». Локальную мутацию можно выполнять даже [во время рендеринга.](/learn/keeping-components-pure#local-mutation-your-components-little-secret) Это удобно и совершенно допустимо!

</DeepDive>

## Копирование объектов с помощью синтаксиса spread {/*copying-objects-with-the-spread-syntax*/}

В предыдущем примере объект `position` всегда создаётся заново из текущих координат курсора. Но часто в новый объект нужно включить *уже имеющиеся* данные. Например, вы хотите обновить *одно* поле формы, сохранив прежние значения остальных полей.

Поля ввода ниже не работают, потому что обработчики `onChange` мутируют состояние:

<Sandpack>

```js {expectedErrors: {'react-compiler': [11, 15, 19]}}
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleFirstNameChange(e) {
    person.firstName = e.target.value;
  }

  function handleLastNameChange(e) {
    person.lastName = e.target.value;
  }

  function handleEmailChange(e) {
    person.email = e.target.value;
  }

  return (
    <>
      <label>
        First name:
        <input
          value={person.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={person.lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <label>
        Email:
        <input
          value={person.email}
          onChange={handleEmailChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

Например, эта строка мутирует состояние из предыдущего рендеринга:

```js
person.firstName = e.target.value;
```

Надёжный способ добиться нужного поведения — создать новый объект и передать его в `setPerson`. Но в этом примере нужно также **скопировать в него существующие данные**, поскольку изменилось только одно поле:

```js
setPerson({
  firstName: e.target.value, // New first name from the input
  lastName: person.lastName,
  email: person.email
});
```

Синтаксис [распространения свойств объекта](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax#spread_in_object_literals) `...` позволяет не копировать каждое свойство отдельно.

```js
setPerson({
  ...person, // Copy the old fields
  firstName: e.target.value // But override this one
});
```

Теперь форма работает!

Обратите внимание: для каждого поля ввода не пришлось объявлять отдельную переменную состояния. В больших формах удобно хранить все данные вместе в одном объекте — если правильно его обновлять!

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleFirstNameChange(e) {
    setPerson({
      ...person,
      firstName: e.target.value
    });
  }

  function handleLastNameChange(e) {
    setPerson({
      ...person,
      lastName: e.target.value
    });
  }

  function handleEmailChange(e) {
    setPerson({
      ...person,
      email: e.target.value
    });
  }

  return (
    <>
      <label>
        First name:
        <input
          value={person.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={person.lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <label>
        Email:
        <input
          value={person.email}
          onChange={handleEmailChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

Обратите внимание: синтаксис spread `...` выполняет поверхностное копирование — копирует только один уровень вложенности. Это быстро, но для обновления вложенного свойства его придётся использовать несколько раз.

<DeepDive>

#### Один обработчик событий для нескольких полей {/*using-a-single-event-handler-for-multiple-fields*/}

В описании объекта можно использовать скобки `[` и `]`, чтобы указать свойство с динамическим именем. Вот тот же пример с одним обработчиком событий вместо трёх:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com'
  });

  function handleChange(e) {
    setPerson({
      ...person,
      [e.target.name]: e.target.value
    });
  }

  return (
    <>
      <label>
        First name:
        <input
          name="firstName"
          value={person.firstName}
          onChange={handleChange}
        />
      </label>
      <label>
        Last name:
        <input
          name="lastName"
          value={person.lastName}
          onChange={handleChange}
        />
      </label>
      <label>
        Email:
        <input
          name="email"
          value={person.email}
          onChange={handleChange}
        />
      </label>
      <p>
        {person.firstName}{' '}
        {person.lastName}{' '}
        ({person.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

Здесь `e.target.name` — это свойство `name`, заданное DOM-элементу `<input>`.

</DeepDive>

## Обновление вложенного объекта {/*updating-a-nested-object*/}

Рассмотрим такую структуру вложенных объектов:

```js
const [person, setPerson] = useState({
  name: 'Niki de Saint Phalle',
  artwork: {
    title: 'Blue Nana',
    city: 'Hamburg',
    image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  }
});
```

Если нужно обновить `person.artwork.city`, с мутацией это просто:

```js
person.artwork.city = 'New Delhi';
```

Но в React состояние считается неизменяемым! Чтобы изменить `city`, сначала нужно создать новый объект `artwork`, предварительно скопировав в него данные прежнего объекта, а затем — новый объект `person`, который ссылается на новый `artwork`:

```js
const nextArtwork = { ...person.artwork, city: 'New Delhi' };
const nextPerson = { ...person, artwork: nextArtwork };
setPerson(nextPerson);
```

Или одним вызовом функции:

```js
setPerson({
  ...person, // Copy other fields
  artwork: { // but replace the artwork
    ...person.artwork, // with the same one
    city: 'New Delhi' // but in New Delhi!
  }
});
```

Это многословно, но хорошо работает во многих случаях:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    setPerson({
      ...person,
      name: e.target.value
    });
  }

  function handleTitleChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        title: e.target.value
      }
    });
  }

  function handleCityChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        city: e.target.value
      }
    });
  }

  function handleImageChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        image: e.target.value
      }
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

</Sandpack>

<DeepDive>

#### На самом деле объекты не вложены друг в друга {/*objects-are-not-really-nested*/}

На первый взгляд, такой объект в коде кажется «вложенным»:

```js
let obj = {
  name: 'Niki de Saint Phalle',
  artwork: {
    title: 'Blue Nana',
    city: 'Hamburg',
    image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
  }
};
```

Однако «вложенность» — не совсем точный способ описать поведение объектов. При выполнении кода «вложенного» объекта не существует. На самом деле перед нами два разных объекта:

```js
let obj1 = {
  title: 'Blue Nana',
  city: 'Hamburg',
  image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
};

let obj2 = {
  name: 'Niki de Saint Phalle',
  artwork: obj1
};
```

Объект `obj1` не находится «внутри» `obj2`. Например, на `obj1` может также «указывать» `obj3`:

```js
let obj1 = {
  title: 'Blue Nana',
  city: 'Hamburg',
  image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
};

let obj2 = {
  name: 'Niki de Saint Phalle',
  artwork: obj1
};

let obj3 = {
  name: 'Copycat',
  artwork: obj1
};
```

Если мутировать `obj3.artwork.city`, изменятся и `obj2.artwork.city`, и `obj1.city`. Причина в том, что `obj3.artwork`, `obj2.artwork` и `obj1` — один и тот же объект. Это сложно заметить, если думать об объектах как о «вложенных». На самом деле это отдельные объекты, «указывающие» друг на друга через свойства.

</DeepDive>

### Краткая логика обновления с Immer {/*write-concise-update-logic-with-immer*/}

Если состояние глубоко вложено, стоит подумать о том, чтобы [уплощить его.](/learn/choosing-the-state-structure#avoid-deeply-nested-state) Но если вы не хотите менять структуру, вместо цепочки spread-операций можно воспользоваться библиотекой [Immer](https://github.com/immerjs/use-immer). Она позволяет писать код удобным, похожим на мутацию способом, а копирование выполняет за вас. С Immer код выглядит так, будто вы «нарушаете правила» и мутируете объект:

```js
updatePerson(draft => {
  draft.artwork.city = 'Lagos';
});
```

Но, в отличие от обычной мутации, прежнее состояние не перезаписывается!

<DeepDive>

#### Как работает Immer? {/*how-does-immer-work*/}

Объект `draft`, предоставленный Immer, — особый тип объекта, называемый [прокси](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy). Он «записывает» ваши действия. Поэтому его можно свободно мутировать! Внутри Immer определяет, какие части `draft` изменились, и создаёт совершенно новый объект с вашими изменениями.

</DeepDive>

Чтобы попробовать Immer:

1. Выполните `npm install use-immer`, чтобы добавить Immer как зависимость.
2. Замените `import { useState } from 'react'` на `import { useImmer } from 'use-immer'`.

Вот предыдущий пример, переписанный с использованием Immer:

<Sandpack>

```js
import { useImmer } from 'use-immer';

export default function Form() {
  const [person, updatePerson] = useImmer({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    updatePerson(draft => {
      draft.name = e.target.value;
    });
  }

  function handleTitleChange(e) {
    updatePerson(draft => {
      draft.artwork.title = e.target.value;
    });
  }

  function handleCityChange(e) {
    updatePerson(draft => {
      draft.artwork.city = e.target.value;
    });
  }

  function handleImageChange(e) {
    updatePerson(draft => {
      draft.artwork.image = e.target.value;
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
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
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

</Sandpack>

Обратите внимание, насколько короче стали обработчики событий. В одном компоненте можно сочетать `useState` и `useImmer` как угодно. Immer помогает делать обработчики компактными, особенно если состояние вложено, а копирование объектов приводит к повторяющемуся коду.

<DeepDive>

#### Почему в React не рекомендуют мутировать состояние? {/*why-is-mutating-state-not-recommended-in-react*/}

На это есть несколько причин:

* **Отладка.** Если пользоваться `console.log` и не мутировать состояние, новые изменения не перепишут данные в старых записях. Поэтому можно ясно увидеть, как состояние менялось между рендерингами.
* **Оптимизация.** Распространённые [стратегии оптимизации](/reference/react/memo) React пропускают работу, если предыдущие пропсы или состояние совпадают со следующими. Если состояние не мутируется, проверить, были ли изменения, очень быстро. Если `prevObj === obj`, можно быть уверенным, что внутри объекта ничего не поменялось.
* **Новые возможности.** Новые возможности React опираются на то, что состояние [считается снимком.](/learn/state-as-a-snapshot) Если мутировать прежние версии состояния, это может помешать использовать такие возможности.
* **Изменение требований.** Некоторые функции приложения — например, отмена и повтор действий, просмотр истории изменений или сброс формы к прежним значениям — проще реализовать, если ничего не мутируется. Можно хранить прежние копии состояния в памяти и повторно использовать их, когда нужно. Если начать с мутаций, позже добавить такие функции может быть трудно.
* **Простота реализации.** React не опирается на мутации, поэтому ему не нужно специально обрабатывать ваши объекты. Не нужно перехватывать их свойства, всегда оборачивать их в прокси или выполнять другую работу при инициализации, как это делают многие «реактивные» решения. Поэтому React позволяет хранить в состоянии любой объект, каким бы большим он ни был, без дополнительных проблем с производительностью или корректностью.

На практике часто можно «обойтись» мутацией состояния в React, но мы настоятельно рекомендуем этого не делать, чтобы вы могли пользоваться новыми возможностями React, рассчитанными на такой подход. Будущие участники разработки, а возможно, и вы сами в будущем, будут вам благодарны!

</DeepDive>

<Recap>

* Считайте всё состояние в React неизменяемым.
* Мутация объектов в состоянии не запускает рендеринг и изменяет состояние в прежних «снимках» рендеринга.
* Вместо мутации создайте *новую* версию объекта и запустите повторный рендеринг, задав её в качестве состояния.
* Для копирования объектов используйте синтаксис spread `{...obj, something: 'newValue'}`.
* Spread выполняет поверхностное копирование: копирует только один уровень.
* Чтобы обновить вложенный объект, создайте копии на всех уровнях от изменяемого свойства до корня.
* Чтобы сократить повторяющийся код копирования, используйте Immer.

</Recap>

<Challenges>

#### Исправление неправильных обновлений состояния {/*fix-incorrect-state-updates*/}

В этой форме есть несколько ошибок. Несколько раз нажмите кнопку увеличения счёта. Обратите внимание: счёт не растёт. Затем измените имя — и счёт внезапно «догонит» нужное значение. Наконец, измените фамилию — и счёт полностью исчезнет.

Исправьте все ошибки. Объясните, почему каждая из них возникает.

<Sandpack>

```js {expectedErrors: {'react-compiler': [11]}}
import { useState } from 'react';

export default function Scoreboard() {
  const [player, setPlayer] = useState({
    firstName: 'Ranjani',
    lastName: 'Shettar',
    score: 10,
  });

  function handlePlusClick() {
    player.score++;
  }

  function handleFirstNameChange(e) {
    setPlayer({
      ...player,
      firstName: e.target.value,
    });
  }

  function handleLastNameChange(e) {
    setPlayer({
      lastName: e.target.value
    });
  }

  return (
    <>
      <label>
        Score: <b>{player.score}</b>
        {' '}
        <button onClick={handlePlusClick}>
          +1
        </button>
      </label>
      <label>
        First name:
        <input
          value={player.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={player.lastName}
          onChange={handleLastNameChange}
        />
      </label>
    </>
  );
}
```

```css
label { display: block; margin-bottom: 10px; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

<Solution>

Вот вариант, в котором исправлены обе ошибки:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [player, setPlayer] = useState({
    firstName: 'Ranjani',
    lastName: 'Shettar',
    score: 10,
  });

  function handlePlusClick() {
    setPlayer({
      ...player,
      score: player.score + 1,
    });
  }

  function handleFirstNameChange(e) {
    setPlayer({
      ...player,
      firstName: e.target.value,
    });
  }

  function handleLastNameChange(e) {
    setPlayer({
      ...player,
      lastName: e.target.value
    });
  }

  return (
    <>
      <label>
        Score: <b>{player.score}</b>
        {' '}
        <button onClick={handlePlusClick}>
          +1
        </button>
      </label>
      <label>
        First name:
        <input
          value={player.firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:
        <input
          value={player.lastName}
          onChange={handleLastNameChange}
        />
      </label>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
```

</Sandpack>

Проблема в `handlePlusClick` заключалась в том, что обработчик мутировал объект `player`. В результате React не знал, что нужно снова выполнить рендеринг, и не обновлял счёт на экране. Когда вы изменили имя, состояние обновилось и запустился рендеринг, который _заодно_ обновил счёт.

Проблема в `handleLastNameChange` заключалась в том, что новый объект не копировал существующие поля `...player`. Поэтому после изменения фамилии счёт терялся.

</Solution>

#### Найдите и исправьте мутацию {/*find-and-fix-the-mutation*/}

На неподвижном фоне находится перетаскиваемая фигура. Её цвет можно изменить с помощью поля выбора.

Но здесь есть ошибка. Если сначала передвинуть фигуру, а потом изменить её цвет, фон (который двигаться не должен!) «прыгнет» к положению фигуры. Этого происходить не должно: в пропс `position` компонента `Background` передаётся `initialPosition`, равный `{ x: 0, y: 0 }`. Почему фон перемещается при изменении цвета?

Найдите и исправьте ошибку.

<Hint>

Если что-то неожиданно изменилось, значит, произошла мутация. Найдите её в `App.js` и исправьте.

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [17]}} src/App.js
import { useState } from 'react';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    shape.position.x += dx;
    shape.position.y += dy;
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

</Sandpack>

<Solution>

Проблема была в мутации внутри `handleMove`. Она изменяла `shape.position`, но это тот же объект, на который указывает `initialPosition`. Поэтому двигались и фигура, и фон. (Это мутация, поэтому изменение не отражается на экране, пока не произойдёт несвязанное обновление — в данном случае смена цвета — и не запустит повторный рендеринг.)

Исправьте код, удалив мутацию из `handleMove` и используя синтаксис spread для копирования фигуры. Учтите, что `+=` — это мутация, поэтому замените его обычной операцией `+`.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    setShape({
      ...shape,
      position: {
        x: shape.position.x + dx,
        y: shape.position.y + dy,
      }
    });
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

</Sandpack>

</Solution>

#### Обновление объекта с помощью Immer {/*update-an-object-with-immer*/}

Это тот же пример с ошибкой, что и в предыдущем задании. На этот раз исправьте мутацию с помощью Immer. Для удобства `useImmer` уже импортирован, поэтому достаточно заменить его на переменную состояния `shape`.

<Sandpack>

```js {expectedErrors: {'react-compiler': [18]}} src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, setShape] = useState({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    shape.position.x += dx;
    shape.position.y += dy;
  }

  function handleColorChange(e) {
    setShape({
      ...shape,
      color: e.target.value
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

<Solution>

Вот тот же вариант, переписанный с Immer. Обработчики событий по-прежнему выглядят так, будто мутируют состояние, но ошибки не возникает. Это потому, что внутри Immer никогда не мутирует существующие объекты.

<Sandpack>

```js src/App.js
import { useImmer } from 'use-immer';
import Background from './Background.js';
import Box from './Box.js';

const initialPosition = {
  x: 0,
  y: 0
};

export default function Canvas() {
  const [shape, updateShape] = useImmer({
    color: 'orange',
    position: initialPosition
  });

  function handleMove(dx, dy) {
    updateShape(draft => {
      draft.position.x += dx;
      draft.position.y += dy;
    });
  }

  function handleColorChange(e) {
    updateShape(draft => {
      draft.color = e.target.value;
    });
  }

  return (
    <>
      <select
        value={shape.color}
        onChange={handleColorChange}
      >
        <option value="orange">orange</option>
        <option value="lightpink">lightpink</option>
        <option value="aliceblue">aliceblue</option>
      </select>
      <Background
        position={initialPosition}
      />
      <Box
        color={shape.color}
        position={shape.position}
        onMove={handleMove}
      >
        Drag me!
      </Box>
    </>
  );
}
```

```js src/Box.js
import { useState } from 'react';

export default function Box({
  children,
  color,
  position,
  onMove
}) {
  const [
    lastCoordinates,
    setLastCoordinates
  ] = useState(null);

  function handlePointerDown(e) {
    e.target.setPointerCapture(e.pointerId);
    setLastCoordinates({
      x: e.clientX,
      y: e.clientY,
    });
  }

  function handlePointerMove(e) {
    if (lastCoordinates) {
      setLastCoordinates({
        x: e.clientX,
        y: e.clientY,
      });
      const dx = e.clientX - lastCoordinates.x;
      const dy = e.clientY - lastCoordinates.y;
      onMove(dx, dy);
    }
  }

  function handlePointerUp(e) {
    setLastCoordinates(null);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        width: 100,
        height: 100,
        cursor: 'grab',
        backgroundColor: color,
        position: 'absolute',
        border: '1px solid black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(
          ${position.x}px,
          ${position.y}px
        )`,
      }}
    >{children}</div>
  );
}
```

```js src/Background.js
export default function Background({
  position
}) {
  return (
    <div style={{
      position: 'absolute',
      transform: `translate(
        ${position.x}px,
        ${position.y}px
      )`,
      width: 250,
      height: 250,
      backgroundColor: 'rgba(200, 200, 0, 0.2)',
    }} />
  );
};
```

```css
body { height: 280px; }
select { margin-bottom: 10px; }
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

</Solution>

</Challenges>
