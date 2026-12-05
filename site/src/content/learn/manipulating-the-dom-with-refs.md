---
title: Манипулирование DOM с помощью ref
---

<Intro>

React автоматически обновляет [DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model/Introduction) в соответствии с результатом рендеринга, поэтому компонентам редко нужно манипулировать им самостоятельно. Но иногда может понадобиться доступ к DOM-элементам, которыми управляет React, например чтобы установить фокус на узел, прокрутить к нему страницу или измерить его размер и положение. В React нет встроенного способа выполнять такие действия, поэтому вам понадобится *ref* на DOM-узел.

</Intro>

<YouWillLearn>

- Как получить доступ к DOM-узлу, которым управляет React, с помощью атрибута `ref`
- Как атрибут JSX `ref` связан с хуком `useRef`
- Как обращаться к DOM-узлу другого компонента
- В каких случаях безопасно изменять DOM, которым управляет React

</YouWillLearn>

## Получение ref на узел {/*getting-a-ref-to-the-node*/}

Чтобы получить доступ к DOM-узлу, которым управляет React, сначала импортируйте хук `useRef`:

```js
import { useRef } from 'react';
```

Затем используйте его, чтобы объявить ref внутри компонента:

```js
const myRef = useRef(null);
```

Наконец, передайте ref в качестве атрибута `ref` JSX-тегу, для которого нужно получить DOM-узел:

```js
<div ref={myRef}>
```

Хук `useRef` возвращает объект с единственным свойством `current`. Изначально `myRef.current` будет равен `null`. Когда React создаст DOM-узел для этого `<div>`, он поместит ссылку на узел в `myRef.current`. Затем вы сможете обратиться к этому DOM-узлу из [обработчиков событий](/learn/responding-to-events) и использовать определённые на нём встроенные [API браузера](https://developer.mozilla.org/docs/Web/API/Element).

```js
// You can use any browser APIs, for example:
myRef.current.scrollIntoView();
```

### Пример: установка фокуса на текстовое поле {/*example-focusing-a-text-input*/}

В этом примере нажатие кнопки установит фокус на поле ввода:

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

Чтобы реализовать это:

1. Объявите `inputRef` с помощью хука `useRef`.
2. Передайте его как `<input ref={inputRef}>`. Так React получит указание **поместить DOM-узел этого `<input>` в `inputRef.current`.**
3. В функции `handleClick` прочитайте DOM-узел поля ввода из `inputRef.current` и вызовите у него [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) с помощью `inputRef.current.focus()`.
4. Передайте обработчик события `handleClick` кнопке `<button>` через `onClick`.

Хотя чаще всего ref используют для манипуляций с DOM, хук `useRef` подходит и для хранения других данных вне React, например ID таймеров. Как и состояние, ref сохраняется между рендерингами. Ref похож на переменную состояния, но его изменение не вызывает повторный рендеринг. Подробнее о ref читайте в разделе [«Ссылки на значения с помощью ref»](/learn/referencing-values-with-refs).

### Пример: прокрутка к элементу {/*example-scrolling-to-an-element*/}

В компоненте может быть несколько ref. В этом примере есть карусель из трёх изображений. Каждая кнопка прокручивает к центру одно из изображений, вызывая браузерный метод [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) для соответствующего DOM-узла:

<Sandpack>

```js
import { useRef } from 'react';

export default function CatFriends() {
  const firstCatRef = useRef(null);
  const secondCatRef = useRef(null);
  const thirdCatRef = useRef(null);

  function handleScrollToFirstCat() {
    firstCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  function handleScrollToSecondCat() {
    secondCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  function handleScrollToThirdCat() {
    thirdCatRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  return (
    <>
      <nav>
        <button onClick={handleScrollToFirstCat}>
          Neo
        </button>
        <button onClick={handleScrollToSecondCat}>
          Millie
        </button>
        <button onClick={handleScrollToThirdCat}>
          Bella
        </button>
      </nav>
      <div>
        <ul>
          <li>
            <img
              src="https://placecats.com/neo/300/200"
              alt="Neo"
              ref={firstCatRef}
            />
          </li>
          <li>
            <img
              src="https://placecats.com/millie/200/200"
              alt="Millie"
              ref={secondCatRef}
            />
          </li>
          <li>
            <img
              src="https://placecats.com/bella/199/200"
              alt="Bella"
              ref={thirdCatRef}
            />
          </li>
        </ul>
      </div>
    </>
  );
}
```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>

<DeepDive>

#### Управление списком ref с помощью callback-ref {/*how-to-manage-a-list-of-refs-using-a-ref-callback*/}

В предыдущих примерах число ref было заранее известно. Но иногда ref нужен для каждого элемента списка, а количество элементов неизвестно. Такой вариант **не сработает**:

```js
<ul>
  {items.map((item) => {
    // Doesn't work!
    const ref = useRef(null);
    return <li ref={ref} />;
  })}
</ul>
```

Это происходит потому, что **хуки можно вызывать только на верхнем уровне компонента.** Нельзя вызывать `useRef` в цикле, условии или внутри вызова `map()`.

Один из способов обойти это ограничение — получить один ref на родительский элемент, а затем использовать методы манипуляции с DOM, например [`querySelectorAll`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll), чтобы «найти» в нём отдельные дочерние узлы. Но этот способ ненадёжен и может перестать работать при изменении структуры DOM.

Другое решение — **передать функцию в атрибут `ref`.** Такую функцию называют [`ref`-колбэком](/reference/react-dom/components/common#ref-callback). Когда наступает время установить ref, React вызовет эту функцию и передаст ей DOM-узел; когда ref нужно очистить, React вызовет функцию очистки, возвращённую callback-функцией. Так можно поддерживать собственный массив или [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) и получать нужный ref по индексу или какому-либо ID.

В этом примере показано, как таким способом прокручивать к произвольному узлу длинного списка:

<Sandpack>

```js
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef(null);
  const [catList, setCatList] = useState(setupCatList);

  function scrollToCat(cat) {
    const map = getMap();
    const node = map.get(cat);
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function getMap() {
    if (!itemsRef.current) {
      // Initialize the Map on first usage.
      itemsRef.current = new Map();
    }
    return itemsRef.current;
  }

  return (
    <>
      <nav>
        <button onClick={() => scrollToCat(catList[0])}>Neo</button>
        <button onClick={() => scrollToCat(catList[5])}>Millie</button>
        <button onClick={() => scrollToCat(catList[8])}>Bella</button>
      </nav>
      <div>
        <ul>
          {catList.map((cat) => (
            <li
              key={cat.id}
              ref={(node) => {
                const map = getMap();
                map.set(cat, node);

                return () => {
                  map.delete(cat);
                };
              }}
            >
              <img src={cat.imageUrl} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catCount = 10;
  const catList = new Array(catCount)
  for (let i = 0; i < catCount; i++) {
    let imageUrl = '';
    if (i < 5) {
      imageUrl = "https://placecats.com/neo/320/240";
    } else if (i < 8) {
      imageUrl = "https://placecats.com/millie/320/240";
    } else {
      imageUrl = "https://placecats.com/bella/320/240";
    }
    catList[i] = {
      id: i,
      imageUrl,
    };
  }
  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>

В этом примере `itemsRef` хранит не один DOM-узел, а [Map](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Map), сопоставляющий ID элемента и DOM-узел. ([В ref можно хранить любые значения!](/learn/referencing-values-with-refs)) Callback-ref [`ref`](/reference/react-dom/components/common#ref-callback) каждого элемента списка отвечает за обновление Map:

```js
<li
  key={cat.id}
  ref={node => {
    const map = getMap();
    // Add to the Map
    map.set(cat, node);

    return () => {
      // Remove from the Map
      map.delete(cat);
    };
  }}
>
```

Позже так можно будет получать отдельные DOM-узлы из Map.

<Note>

Когда включён Strict Mode, в режиме разработки callback-функции ref запускаются дважды.

Подробнее о том, [как это помогает находить ошибки](/reference/react/StrictMode#fixing-bugs-found-by-re-running-ref-callbacks-in-development) в callback-ref.

</Note>

</DeepDive>

## Доступ к DOM-узлам другого компонента {/*accessing-another-components-dom-nodes*/}

<Pitfall>
Ref — это выход за пределы обычных возможностей React. Ручное управление DOM-узлами _другого_ компонента может сделать код хрупким.
</Pitfall>

Ref можно передавать от родительского компонента дочернему [так же, как любой другой проп](/learn/passing-props-to-a-component).

```js {3-4,9}
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
}

function MyForm() {
  const inputRef = useRef(null);
  return <MyInput ref={inputRef} />
}
```

В предыдущем примере ref создаётся в родительском компоненте `MyForm` и передаётся дочернему компоненту `MyInput`. Затем `MyInput` передаёт ref тегу `<input>`. Поскольку `<input>` — [встроенный компонент](/reference/react-dom/components/common), React присваивает свойству `.current` объекта ref DOM-элемент `<input>`.

Созданный в `MyForm` `inputRef` теперь указывает на DOM-элемент `<input>`, возвращённый из `MyInput`. Обработчик щелчка в `MyForm` может обратиться к `inputRef` и вызвать `focus()`, чтобы установить фокус на `<input>`.

<Sandpack>

```js
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
}

export default function MyForm() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

<DeepDive>

#### Открытие части API через императивный дескриптор {/*exposing-a-subset-of-the-api-with-an-imperative-handle*/}

В предыдущем примере ref, переданный в `MyInput`, передаётся исходному DOM-элементу ввода. Благодаря этому родительский компонент может вызвать у него `focus()`. Но родительский компонент также сможет делать и другие вещи, например менять CSS-стили. В редких случаях может понадобиться ограничить доступную функциональность. Для этого используйте [`useImperativeHandle`](/reference/react/useImperativeHandle):

<Sandpack>

```js
import { useRef, useImperativeHandle } from "react";

function MyInput({ ref }) {
  const realInputRef = useRef(null);
  useImperativeHandle(ref, () => ({
    // Only expose focus and nothing else
    focus() {
      realInputRef.current.focus();
    },
  }));
  return <input ref={realInputRef} />;
};

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>Focus the input</button>
    </>
  );
}
```

</Sandpack>

Здесь `realInputRef` внутри `MyInput` хранит настоящий DOM-узел поля ввода. Но [`useImperativeHandle`](/reference/react/useImperativeHandle) указывает React предоставить родительскому компоненту созданный вами специальный объект в качестве значения ref. Поэтому `inputRef.current` внутри компонента `Form` будет содержать только метод `focus`. В этом случае «дескриптор» ref — не DOM-узел, а пользовательский объект, созданный внутри вызова [`useImperativeHandle`](/reference/react/useImperativeHandle).

</DeepDive>

## Когда React назначает ref {/*when-react-attaches-the-refs*/}

В React каждое обновление разделяется на [два этапа](/learn/render-and-commit#step-3-react-commits-changes-to-the-dom):

* Во время **рендеринга** React вызывает компоненты, чтобы определить, что должно отображаться на экране.
* Во время **применения изменений к DOM** React вносит изменения в DOM.

Как правило, [не следует](/learn/referencing-values-with-refs#best-practices-for-refs) обращаться к ref во время рендеринга. Это касается и ref, содержащих DOM-узлы. При первом рендеринге DOM-узлы ещё не созданы, поэтому `ref.current` равен `null`. При повторном рендеринге DOM-узлы ещё не обновлены. Следовательно, читать их пока рано.

React задаёт значение `ref.current` во время применения изменений к DOM. Перед обновлением DOM React устанавливает `null` для затронутых значений `ref.current`. После обновления DOM React сразу же присваивает им соответствующие DOM-узлы.

**Обычно к ref обращаются из обработчиков событий.** Если нужно выполнить действие с ref, но нет определённого события, в котором его можно выполнить, может понадобиться эффект. Об эффектах рассказывается в следующих разделах.

<DeepDive>

#### Синхронное применение обновлений состояния с помощью flushSync {/*flushing-state-updates-synchronously-with-flush-sync*/}

Рассмотрим такой код: он добавляет новое дело и прокручивает страницу к последнему элементу списка. Обратите внимание: по какой-то причине прокрутка всегда останавливается на деле, которое было последним *до* добавления нового:

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function TodoList() {
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAdd() {
    const newTodo = { id: nextId++, text: text };
    setText('');
    setTodos([ ...todos, newTodo]);
    listRef.current.lastChild.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }

  return (
    <>
      <button onClick={handleAdd}>
        Add
      </button>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <ul ref={listRef}>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}

let nextId = 0;
let initialTodos = [];
for (let i = 0; i < 20; i++) {
  initialTodos.push({
    id: nextId++,
    text: 'Todo #' + (i + 1)
  });
}
```

</Sandpack>

Проблема заключается в этих двух строках:

```js
setTodos([ ...todos, newTodo]);
listRef.current.lastChild.scrollIntoView();
```

В React [обновления состояния ставятся в очередь.](/learn/queueing-a-series-of-state-updates) Обычно это именно то, что нужно. Но здесь это создаёт проблему: `setTodos` не обновляет DOM немедленно. Поэтому к моменту прокрутки списка к последнему элементу новое дело ещё не добавлено. Из-за этого прокрутка всегда «отстаёт» на один элемент.

Чтобы исправить проблему, можно принудительно попросить React синхронно обновить («сбросить») DOM. Для этого импортируйте `flushSync` из `react-dom` и **оберните обновление состояния** вызовом `flushSync`:

```js
flushSync(() => {
  setTodos([ ...todos, newTodo]);
});
listRef.current.lastChild.scrollIntoView();
```

Это укажет React синхронно обновить DOM сразу после выполнения кода внутри `flushSync`. В результате новое последнее дело уже будет в DOM к тому моменту, когда вы начнёте прокрутку:

<Sandpack>

```js
import { useState, useRef } from 'react';
import { flushSync } from 'react-dom';

export default function TodoList() {
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAdd() {
    const newTodo = { id: nextId++, text: text };
    flushSync(() => {
      setText('');
      setTodos([ ...todos, newTodo]);
    });
    listRef.current.lastChild.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }

  return (
    <>
      <button onClick={handleAdd}>
        Add
      </button>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <ul ref={listRef}>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}

let nextId = 0;
let initialTodos = [];
for (let i = 0; i < 20; i++) {
  initialTodos.push({
    id: nextId++,
    text: 'Todo #' + (i + 1)
  });
}
```

</Sandpack>

</DeepDive>

## Рекомендации по работе с DOM через ref {/*best-practices-for-dom-manipulation-with-refs*/}

Ref — это выход за пределы обычных возможностей React. Используйте его, только когда нужно «выйти за границы React». Например, чтобы управлять фокусом или положением прокрутки, либо вызывать API браузера, к которым React не предоставляет доступа.

Если ограничиться неразрушающими действиями, такими как установка фокуса и прокрутка, проблем возникнуть не должно. Но при попытке **изменить** DOM вручную можно вступить в конфликт с изменениями, которые вносит React.

Чтобы показать проблему, этот пример содержит приветственное сообщение и две кнопки. Первая кнопка переключает его наличие с помощью [условного рендеринга](/learn/conditional-rendering) и [состояния](/learn/state-a-components-memory), как обычно делают в React. Вторая кнопка принудительно удаляет сообщение из DOM, используя API DOM [`remove()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/remove) в обход React.

Несколько раз нажмите «Toggle with setState». Сообщение должно исчезать и появляться снова. Затем нажмите «Remove from the DOM». Сообщение будет принудительно удалено. Наконец, нажмите «Toggle with setState»:

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Counter() {
  const [show, setShow] = useState(true);
  const ref = useRef(null);

  return (
    <div>
      <button
        onClick={() => {
          setShow(!show);
        }}>
        Toggle with setState
      </button>
      <button
        onClick={() => {
          ref.current.remove();
        }}>
        Remove from the DOM
      </button>
      {show && <p ref={ref}>Hello world</p>}
    </div>
  );
}
```

```css
p,
button {
  display: block;
  margin: 10px;
}
```

</Sandpack>

После ручного удаления DOM-элемента попытка снова отобразить его с помощью `setState` приведёт к сбою. Вы изменили DOM, и React не знает, как продолжить правильно им управлять.

**Не изменяйте DOM-узлы, которыми управляет React.** Изменение таких элементов, добавление или удаление их потомков может привести к несогласованному отображению или сбоям, как в примере выше.

Но это не означает, что делать так нельзя ни при каких обстоятельствах. Нужно соблюдать осторожность. **Безопасно изменять части DOM, которые React _не нужно_ обновлять.** Например, если некоторый `<div>` всегда пуст в JSX, React не будет изменять список его дочерних элементов. Поэтому вручную добавлять и удалять элементы внутри него безопасно.

<Recap>

- Ref — общее понятие, но чаще всего с их помощью хранят DOM-элементы; для этого применяют `ref`.
- Чтобы React поместил DOM-узел в `myRef.current`, передайте ему `<div ref={myRef}>`.
- Обычно ref используют для неразрушающих действий: установки фокуса, прокрутки или измерения DOM-элементов.
- Компонент по умолчанию не предоставляет свои DOM-узлы. Чтобы открыть доступ к DOM-узлу, используйте проп `ref`.
- Не изменяйте DOM-узлы, которыми управляет React.
- Если всё же изменяете управляемый React DOM-узел, меняйте только те его части, которые React не нужно обновлять.

</Recap>

<Challenges>

#### Воспроизведите и приостановите видео {/*play-and-pause-the-video*/}

В этом примере кнопка переключает переменную состояния между воспроизведением и паузой. Но для реального запуска или приостановки видео недостаточно изменить состояние. Нужно также вызвать [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) и [`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) у DOM-элемента `<video>`. Добавьте к нему ref и заставьте кнопку работать.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video width="250">
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  )
}
```

```css
button { display: block; margin-bottom: 20px; }
```

</Sandpack>

Дополнительное задание: синхронизируйте кнопку «Play» с воспроизведением видео, даже если пользователь нажмёт на видео правой кнопкой и включит его с помощью встроенных элементов управления браузера. Для этого можно подписаться на события `onPlay` и `onPause` видео.

<Solution>

Объявите ref и передайте его элементу `<video>`. Затем в обработчике события вызывайте `ref.current.play()` или `ref.current.pause()` в зависимости от следующего состояния.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ref = useRef(null);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);

    if (nextIsPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video
        width="250"
        ref={ref}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  )
}
```

```css
button { display: block; margin-bottom: 20px; }
```

</Sandpack>

Чтобы обрабатывать нажатия на встроенные элементы управления браузера, добавьте элементу `<video>` обработчики `onPlay` и `onPause`, которые вызывают `setIsPlaying`. Так при воспроизведении видео через браузер его состояние тоже будет обновляться.

</Solution>

#### Установите фокус на поле поиска {/*focus-the-search-field*/}

Сделайте так, чтобы при нажатии кнопки «Search» фокус устанавливался на поле.

<Sandpack>

```js
export default function Page() {
  return (
    <>
      <nav>
        <button>Search</button>
      </nav>
      <input
        placeholder="Looking for something?"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

Добавьте ref полю ввода и вызовите `focus()` у DOM-узла, чтобы установить на нём фокус:

<Sandpack>

```js
import { useRef } from 'react';

export default function Page() {
  const inputRef = useRef(null);
  return (
    <>
      <nav>
        <button onClick={() => {
          inputRef.current.focus();
        }}>
          Search
        </button>
      </nav>
      <input
        ref={inputRef}
        placeholder="Looking for something?"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

</Solution>

#### Прокручивайте карусель изображений {/*scrolling-an-image-carousel*/}

В этой карусели изображений кнопка «Next» переключает активное изображение. Сделайте так, чтобы при щелчке галерея горизонтально прокручивалась к активному изображению. Для этого нужно вызвать [`scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) у DOM-узла активного изображения:

```js
node.scrollIntoView({
  behavior: 'smooth',
  block: 'nearest',
  inline: 'center'
});
```

<Hint>

Для этого задания не нужно иметь ref на каждое изображение. Достаточно ref на текущее активное изображение или на весь список. Используйте `flushSync`, чтобы DOM обновился *до* прокрутки.

</Hint>

<Sandpack>

```js
import { useState } from 'react';

export default function CatFriends() {
  const [index, setIndex] = useState(0);
  return (
    <>
      <nav>
        <button onClick={() => {
          if (index < catList.length - 1) {
            setIndex(index + 1);
          } else {
            setIndex(0);
          }
        }}>
          Next
        </button>
      </nav>
      <div>
        <ul>
          {catList.map((cat, i) => (
            <li key={cat.id}>
              <img
                className={
                  index === i ?
                    'active' :
                    ''
                }
                src={cat.imageUrl}
                alt={'Cat #' + cat.id}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const catCount = 10;
const catList = new Array(catCount);
for (let i = 0; i < catCount; i++) {
  const bucket = Math.floor(Math.random() * catCount) % 2;
  let imageUrl = '';
  switch (bucket) {
    case 0: {
      imageUrl = "https://placecats.com/neo/250/200";
      break;
    }
    case 1: {
      imageUrl = "https://placecats.com/millie/250/200";
      break;
    }
    case 2:
    default: {
      imageUrl = "https://placecats.com/bella/250/200";
      break;
    }
  }
  catList[i] = {
    id: i,
    imageUrl,
  };
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}

img {
  padding: 10px;
  margin: -10px;
  transition: background 0.2s linear;
}

.active {
  background: rgba(0, 100, 150, 0.4);
}
```

</Sandpack>

<Solution>

Объявите `selectedRef` и передавайте его условно только текущему изображению:

```js
<li ref={index === i ? selectedRef : null}>
```

Когда `index === i`, то есть изображение выбрано, элементу `<li>` будет назначен `selectedRef`. React проследит, чтобы `selectedRef.current` всегда указывал на правильный DOM-узел.

Обратите внимание: вызов `flushSync` необходим, чтобы принудительно обновить DOM до прокрутки. Иначе `selectedRef.current` всегда указывал бы на элемент, выбранный ранее.

<Sandpack>

```js
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export default function CatFriends() {
  const selectedRef = useRef(null);
  const [index, setIndex] = useState(0);

  return (
    <>
      <nav>
        <button onClick={() => {
          flushSync(() => {
            if (index < catList.length - 1) {
              setIndex(index + 1);
            } else {
              setIndex(0);
            }
          });
          selectedRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
          });
        }}>
          Next
        </button>
      </nav>
      <div>
        <ul>
          {catList.map((cat, i) => (
            <li
              key={cat.id}
              ref={index === i ?
                selectedRef :
                null
              }
            >
              <img
                className={
                  index === i ?
                    'active'
                    : ''
                }
                src={cat.imageUrl}
                alt={'Cat #' + cat.id}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

const catCount = 10;
const catList = new Array(catCount);
for (let i = 0; i < catCount; i++) {
  const bucket = Math.floor(Math.random() * catCount) % 2;
  let imageUrl = '';
  switch (bucket) {
    case 0: {
      imageUrl = "https://placecats.com/neo/250/200";
      break;
    }
    case 1: {
      imageUrl = "https://placecats.com/millie/250/200";
      break;
    }
    case 2:
    default: {
      imageUrl = "https://placecats.com/bella/250/200";
      break;
    }
  }
  catList[i] = {
    id: i,
    imageUrl,
  };
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}

img {
  padding: 10px;
  margin: -10px;
  transition: background 0.2s linear;
}

.active {
  background: rgba(0, 100, 150, 0.4);
}
```

</Sandpack>

</Solution>

#### Установите фокус на поле поиска в отдельных компонентах {/*focus-the-search-field-with-separate-components*/}

Сделайте так, чтобы при нажатии кнопки «Search» фокус устанавливался на поле. Обратите внимание: каждый компонент определён в отдельном файле, и его нельзя переносить. Как связать компоненты?

<Hint>

Чтобы разрешить доступ к DOM-узлу собственного компонента, например `SearchInput`, передайте ему `ref` как проп.

</Hint>

<Sandpack>

```js src/App.js
import SearchButton from './SearchButton.js';
import SearchInput from './SearchInput.js';

export default function Page() {
  return (
    <>
      <nav>
        <SearchButton />
      </nav>
      <SearchInput />
    </>
  );
}
```

```js src/SearchButton.js
export default function SearchButton() {
  return (
    <button>
      Search
    </button>
  );
}
```

```js src/SearchInput.js
export default function SearchInput() {
  return (
    <input
      placeholder="Looking for something?"
    />
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

Добавьте проп `onClick` компоненту `SearchButton` и передайте его встроенной кнопке браузера `<button>`. Компонент `SearchButton` должен передать этот проп дальше. Также передайте ref компоненту `<SearchInput>`: он перешлёт его настоящему `<input>` и заполнит нужным DOM-узлом. Наконец, в обработчике щелчка вызовите `focus` у DOM-узла, хранящегося в ref.

<Sandpack>

```js src/App.js
import { useRef } from 'react';
import SearchButton from './SearchButton.js';
import SearchInput from './SearchInput.js';

export default function Page() {
  const inputRef = useRef(null);
  return (
    <>
      <nav>
        <SearchButton onClick={() => {
          inputRef.current.focus();
        }} />
      </nav>
      <SearchInput ref={inputRef} />
    </>
  );
}
```

```js src/SearchButton.js
export default function SearchButton({ onClick }) {
  return (
    <button onClick={onClick}>
      Search
    </button>
  );
}
```

```js src/SearchInput.js
export default function SearchInput({ ref }) {
  return (
    <input
      ref={ref}
      placeholder="Looking for something?"
    />
  );
}
```

```css
button { display: block; margin-bottom: 10px; }
```

</Sandpack>

</Solution>

</Challenges>
