---
title: 'Возможно, вам не нужен эффект'
---

<Intro>

Эффекты — это способ выйти за пределы парадигмы React. Они позволяют синхронизировать компоненты с внешними системами: например, виджетом, который не использует React, сетью или DOM браузера. Если внешняя система не задействована (например, вы хотите обновлять состояние компонента при изменении пропсов или состояния), эффект обычно не нужен. Удалив ненужные эффекты, вы сделаете код понятнее, быстрее и менее подверженным ошибкам.

</Intro>

<YouWillLearn>

* Почему и как удалять ненужные эффекты из компонентов
* Как кэшировать дорогие вычисления без эффектов
* Как сбрасывать и корректировать состояние компонента без эффектов
* Как делиться логикой между обработчиками событий
* Какую логику следует перенести в обработчики событий
* Как сообщать родительским компонентам об изменениях

</YouWillLearn>

## Как удалять ненужные эффекты {/*how-to-remove-unnecessary-effects*/}

Есть два распространённых случая, когда эффекты не нужны:

* **Эффекты не нужны для преобразования данных при рендеринге.** Допустим, перед отображением нужно отфильтровать список. Может возникнуть желание написать эффект, который обновляет переменную состояния при изменении списка. Но это неэффективно. Когда вы обновляете состояние, React сначала вызывает функции компонентов, чтобы вычислить, что должно появиться на экране. Затем React [применяет изменения](/learn/render-and-commit) к DOM и обновляет экран. После этого React запускает эффекты. Если эффект сразу же обновляет состояние, весь процесс начинается заново! Чтобы не выполнять лишние проходы рендеринга, преобразуйте данные на верхнем уровне компонентов. Этот код будет автоматически выполняться снова при изменении пропсов или состояния.
* **Эффекты не нужны для обработки действий пользователя.** Например, нужно отправить POST-запрос на `/api/buy` и показать уведомление, когда пользователь покупает товар. В обработчике нажатия кнопки «Купить» точно известно, что произошло. К моменту запуска эффекта уже неизвестно, *что именно* сделал пользователь (например, какую кнопку нажал). Поэтому действия пользователя обычно обрабатывают в соответствующих обработчиках событий.

Эффекты *нужны*, чтобы [синхронизироваться](/learn/synchronizing-with-effects#what-are-effects-and-how-are-they-different-from-events) с внешними системами. Например, можно написать эффект, поддерживающий синхронизацию виджета jQuery с состоянием React. С помощью эффектов также можно получать данные: например, синхронизировать результаты поиска с текущим поисковым запросом. Помните, что современные [фреймворки](/learn/creating-a-react-app#full-stack-frameworks) предлагают более эффективные встроенные механизмы получения данных, чем эффекты непосредственно в компонентах.

Чтобы выработать правильную интуицию, рассмотрим несколько конкретных примеров.

### Обновление состояния на основе пропсов или состояния {/*updating-state-based-on-props-or-state*/}

Предположим, в компоненте есть две переменные состояния: `firstName` и `lastName`. Нужно получить из них `fullName`, соединив значения. Кроме того, `fullName` должен обновляться при изменении `firstName` или `lastName`. Первым делом может прийти в голову добавить переменную состояния `fullName` и обновлять её в эффекте:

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

Это сложнее, чем нужно, и к тому же неэффективно: сначала выполняется полный проход рендеринга с устаревшим значением `fullName`, а сразу после этого компонент рендерится ещё раз с обновлённым значением. Удалите переменную состояния и эффект:

```js {4-5}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  // ✅ Good: calculated during rendering
  const fullName = firstName + ' ' + lastName;
  // ...
}
```

**Если значение можно вычислить из уже имеющихся пропсов или состояния, [не храните его в состоянии.](/learn/choosing-the-state-structure#avoid-redundant-state) Вычисляйте его во время рендеринга.** Так код будет работать быстрее (не будет лишних каскадных обновлений), станет проще (кода будет меньше) и будет реже приводить к ошибкам (разные переменные состояния не смогут рассинхронизироваться). Если этот подход для вас нов, в статье [«Мышление в терминах React»](/learn/thinking-in-react#step-3-find-the-minimal-but-complete-representation-of-ui-state) объясняется, что следует хранить в состоянии.

### Кэширование дорогих вычислений {/*caching-expensive-calculations*/}

Этот компонент вычисляет `visibleTodos`: берёт список `todos` из пропсов и фильтрует его по пропсу `filter`. Может возникнуть желание сохранить результат в состоянии и обновлять его эффектом:

```js {expectedErrors: {'react-compiler': [7]}} {4-8}
function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [visibleTodos, setVisibleTodos] = useState([]);
  useEffect(() => {
    setVisibleTodos(getFilteredTodos(todos, filter));
  }, [todos, filter]);

  // ...
}
```

Как и в предыдущем примере, это и не нужно, и неэффективно. Для начала удалите состояние и эффект:

```js {3-4}
function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  // ✅ This is fine if getFilteredTodos() is not slow.
  const visibleTodos = getFilteredTodos(todos, filter);
  // ...
}
```

Обычно такого кода достаточно! Но, возможно, `getFilteredTodos()` работает медленно или элементов `todos` очень много. В таком случае не хочется повторно вызывать `getFilteredTodos()`, если изменилось какое-нибудь несвязанное состояние, например `newTodo`.

Дорогое вычисление можно кэшировать (или [«мемоизировать»](https://en.wikipedia.org/wiki/Memoization)), обернув его в хук [`useMemo`](/reference/react/useMemo):

<Note>

[Компилятор React](/learn/react-compiler) может автоматически мемоизировать дорогие вычисления, поэтому во многих случаях вручную вызывать `useMemo` не понадобится.

</Note>

```js {5-8}
import { useMemo, useState } from 'react';

function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  const visibleTodos = useMemo(() => {
    // ✅ Does not re-run unless todos or filter change
    return getFilteredTodos(todos, filter);
  }, [todos, filter]);
  // ...
}
```

То же самое в одну строку:

```js {5-6}
import { useMemo, useState } from 'react';

function TodoList({ todos, filter }) {
  const [newTodo, setNewTodo] = useState('');
  // ✅ Does not re-run getFilteredTodos() unless todos or filter change
  const visibleTodos = useMemo(() => getFilteredTodos(todos, filter), [todos, filter]);
  // ...
}
```

**Так вы сообщаете React, что внутреннюю функцию не нужно выполнять повторно, пока не изменятся `todos` или `filter`.** При первом рендеринге React запомнит результат вызова `getFilteredTodos()`. При следующих рендерингах React проверит, изменились ли `todos` или `filter`. Если нет, `useMemo` вернёт сохранённый результат. Если изменились, React снова вызовет внутреннюю функцию и сохранит её результат.

Функция, переданная в [`useMemo`](/reference/react/useMemo), выполняется во время рендеринга. Поэтому этот приём подходит только для [чистых вычислений.](/learn/keeping-components-pure)

<DeepDive>

#### Как понять, что вычисление дорогое? {/*how-to-tell-if-a-calculation-is-expensive*/}

Как правило, вычисление не будет дорогим, если только вы не создаёте или не перебираете тысячи объектов. Чтобы оценить затраты точнее, можно добавить в код вызов `console.log`, измеряющий время выполнения:

```js {1,3}
console.time('filter array');
const visibleTodos = getFilteredTodos(todos, filter);
console.timeEnd('filter array');
```

Выполните измеряемое действие, например введите текст в поле. В консоли появятся записи вроде `filter array: 0.15ms`. Если суммарное время заметно (скажем, `1ms` или больше), возможно, вычисление стоит мемоизировать. Для проверки оберните его в `useMemo` и посмотрите, уменьшилось ли суммарное время этого действия:

```js
console.time('filter array');
const visibleTodos = useMemo(() => {
  return getFilteredTodos(todos, filter); // Skipped if todos and filter haven't changed
}, [todos, filter]);
console.timeEnd('filter array');
```

`useMemo` не ускорит *первый* рендеринг. Он помогает лишь пропускать ненужную работу при обновлениях.

Помните, что ваш компьютер, вероятно, быстрее устройств пользователей, поэтому полезно проверить производительность с искусственным замедлением. Например, в Chrome для этого есть параметр [ограничения скорости CPU](https://developer.chrome.com/blog/new-in-devtools-61/#throttling).

Также учитывайте, что измерения в режиме разработки не дают самых точных результатов. (Например, когда включён [строгий режим](/reference/react/StrictMode), каждый компонент рендерится дважды, а не один раз.) Для наиболее точных замеров соберите приложение для продакшена и проверьте его на устройстве, похожем на устройства ваших пользователей.

</DeepDive>

### Сброс всего состояния при изменении пропса {/*resetting-all-state-when-a-prop-changes*/}

Компонент `ProfilePage` получает пропс `userId`. На странице есть поле для комментария, значение которого хранится в переменной состояния `comment`. Однажды вы замечаете проблему: при переходе с одного профиля на другой состояние `comment` не сбрасывается. Из-за этого легко случайно оставить комментарий в профиле не того пользователя. Чтобы исправить проблему, нужно очищать `comment` при каждом изменении `userId`:

```js {expectedErrors: {'react-compiler': [6]}} {4-7}
export default function ProfilePage({ userId }) {
  const [comment, setComment] = useState('');

  // 🔴 Avoid: Resetting state on prop change in an Effect
  useEffect(() => {
    setComment('');
  }, [userId]);
  // ...
}
```

Это неэффективно: сначала `ProfilePage` и его дочерние компоненты отрендерятся с устаревшим значением, а затем — ещё раз. Кроме того, подход усложняет код: так пришлось бы поступить *в каждом* компоненте внутри `ProfilePage`, у которого есть собственное состояние. Например, если интерфейс комментария вложенный, нужно сбросить и состояние вложенных компонентов.

Вместо этого можно явно сообщить React, что профиль каждого пользователя — это отдельный профиль, задав ему ключ. Разделите компонент на два и передайте атрибут `key` внутреннему компоненту из внешнего:

```js {5,11-12}
export default function ProfilePage({ userId }) {
  return (
    <Profile
      userId={userId}
      key={userId}
    />
  );
}

function Profile({ userId }) {
  // ✅ This and any other state below will reset on key change automatically
  const [comment, setComment] = useState('');
  // ...
}
```

Обычно React сохраняет состояние, когда тот же компонент рендерится на том же месте. **Передавая `userId` как `key` компоненту `Profile`, вы просите React считать компоненты `Profile` с разными `userId` разными компонентами, которые не должны делить состояние.** При изменении ключа (в данном случае это `userId`) React заново создаст DOM и [сбросит состояние](/learn/preserving-and-resetting-state#option-2-resetting-state-with-a-key) компонента `Profile` и всех его дочерних компонентов. Теперь поле `comment` будет автоматически очищаться при переходе между профилями.

Обратите внимание: в этом примере только внешний компонент `ProfilePage` экспортируется и доступен другим файлам проекта. Компонентам, которые рендерят `ProfilePage`, не нужно передавать ему ключ: они передают `userId` как обычный пропс. То, что `ProfilePage` передаёт его как `key` внутреннему компоненту `Profile`, — деталь реализации.

### Корректировка части состояния при изменении пропса {/*adjusting-some-state-when-a-prop-changes*/}

Иногда при изменении пропса нужно сбросить или скорректировать только часть состояния.

Компонент `List` получает список `items` через пропс и хранит выбранный элемент в переменной состояния `selection`. Нужно сбрасывать `selection` в `null`, когда пропс `items` получает другой массив:

```js {expectedErrors: {'react-compiler': [7]}} {5-8}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  // 🔴 Avoid: Adjusting state on prop change in an Effect
  useEffect(() => {
    setSelection(null);
  }, [items]);
  // ...
}
```

Этот вариант тоже неидеален. При каждом изменении `items` компонент `List` и его дочерние компоненты сначала отрендерятся с устаревшим `selection`. Затем React обновит DOM и запустит эффекты. Наконец, вызов `setSelection(null)` приведёт к ещё одному рендерингу `List` и его дочерних компонентов, и весь процесс начнётся сначала.

Сначала удалите эффект. Вместо него скорректируйте состояние непосредственно во время рендеринга:

```js {5-11}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selection, setSelection] = useState(null);

  // Better: Adjust the state while rendering
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setSelection(null);
  }
  // ...
}
```

[Сохранять сведения о предыдущем рендеринге](/reference/react/useState#storing-information-from-previous-renders) таким способом может быть непросто, но это лучше, чем обновлять то же состояние в эффекте. В приведённом примере `setSelection` вызывается прямо во время рендеринга. После выхода из компонента с оператором `return` React немедленно снова отрендерит `List`. Дочерние компоненты `List` ещё не отрендерились, а DOM ещё не обновился, поэтому дочерние компоненты `List` пропустят рендеринг с устаревшим значением `selection`.

Когда вы обновляете компонент во время рендеринга, React отбрасывает возвращённый JSX и сразу повторяет рендеринг. Чтобы избежать очень медленных каскадных повторов, React разрешает обновлять во время рендеринга только состояние *того же* компонента. Если обновить состояние другого компонента, появится ошибка. Условие вроде `items !== prevItems` необходимо, чтобы не допустить бесконечного цикла. Состояние можно корректировать таким образом, но любые другие побочные эффекты (например, изменение DOM или установка таймера) должны оставаться в обработчиках событий или эффектах, чтобы [компоненты оставались чистыми.](/learn/keeping-components-pure)

**Хотя этот способ эффективнее эффекта, большинству компонентов не нужно и он.** Как бы вы ни поступили, изменение состояния на основе пропсов или другого состояния усложняет понимание и отладку потока данных. Всегда проверяйте, нельзя ли вместо этого [сбросить всё состояние с помощью ключа](#resetting-all-state-when-a-prop-changes) или [вычислить всё во время рендеринга](#updating-state-based-on-props-or-state). Например, вместо хранения и сброса выбранного *элемента* можно хранить его *идентификатор*:

```js {3-5}
function List({ items }) {
  const [isReverse, setIsReverse] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  // ✅ Best: Calculate everything during rendering
  const selection = items.find(item => item.id === selectedId) ?? null;
  // ...
}
```

Теперь корректировать состояние не нужно. Если элемент с выбранным идентификатором есть в списке, он остаётся выбранным. Если его нет, `selection`, вычисленный во время рендеринга, будет равен `null`, потому что совпадение не найдено. Поведение меняется, но, пожалуй, становится лучше: при большинстве изменений `items` выбранный элемент сохраняется.

### Общая логика для обработчиков событий {/*sharing-logic-between-event-handlers*/}

Допустим, на странице товара есть две кнопки («Купить» и «Оформить заказ»), и обе позволяют купить товар. Нужно показывать уведомление, когда пользователь кладёт товар в корзину. Вызов `showNotification()` в обработчиках нажатия обеих кнопок кажется повторением, поэтому может возникнуть желание поместить эту логику в эффект:

```js {2-7}
function ProductPage({ product, addToCart }) {
  // 🔴 Avoid: Event-specific logic inside an Effect
  useEffect(() => {
    if (product.isInCart) {
      showNotification(`Added ${product.name} to the shopping cart!`);
    }
  }, [product]);

  function handleBuyClick() {
    addToCart(product);
  }

  function handleCheckoutClick() {
    addToCart(product);
    navigateTo('/checkout');
  }
  // ...
}
```

Этот эффект не нужен и, скорее всего, приведёт к ошибкам. Например, приложение может «запоминать» корзину между перезагрузками страницы. Если один раз добавить товар в корзину, а затем обновить страницу, уведомление появится снова. Оно будет появляться при каждом обновлении страницы товара, потому что `product.isInCart` уже будет равно `true` при загрузке, и эффект вызовет `showNotification()`.

**Если вы не уверены, должно ли что-то выполняться в эффекте или в обработчике события, спросите себя, *почему* этот код должен запускаться. Используйте эффекты только для кода, который должен выполняться *из-за того, что компонент показан пользователю*.** В нашем примере уведомление должно появляться, потому что пользователь *нажал кнопку*, а не потому, что ему показали страницу! Удалите эффект и вынесите общую логику в функцию, вызываемую обоими обработчиками:

```js {2-6,9,13}
function ProductPage({ product, addToCart }) {
  // ✅ Good: Event-specific logic is called from event handlers
  function buyProduct() {
    addToCart(product);
    showNotification(`Added ${product.name} to the shopping cart!`);
  }

  function handleBuyClick() {
    buyProduct();
  }

  function handleCheckoutClick() {
    buyProduct();
    navigateTo('/checkout');
  }
  // ...
}
```

Так вы одновременно удалите ненужный эффект и исправите ошибку.

### Отправка POST-запроса {/*sending-a-post-request*/}

Компонент `Form` отправляет два вида POST-запросов. При монтировании он отправляет аналитическое событие. Когда пользователь заполняет форму и нажимает кнопку отправки, компонент отправляет POST-запрос на `/api/register`:

```js {5-8,10-16}
function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // ✅ Good: This logic should run because the component was displayed
  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_form' });
  }, []);

  // 🔴 Avoid: Event-specific logic inside an Effect
  const [jsonToSubmit, setJsonToSubmit] = useState(null);
  useEffect(() => {
    if (jsonToSubmit !== null) {
      post('/api/register', jsonToSubmit);
    }
  }, [jsonToSubmit]);

  function handleSubmit(e) {
    e.preventDefault();
    setJsonToSubmit({ firstName, lastName });
  }
  // ...
}
```

Применим тот же принцип, что и в предыдущем примере.

Аналитический POST-запрос следует оставить в эффекте. Причина отправить аналитическое событие — форма была показана. (В режиме разработки оно сработает дважды; о том, как с этим справиться, [см. здесь](/learn/synchronizing-with-effects#sending-analytics).)

Однако отправка POST-запроса на `/api/register` вызвана не тем, что форма *показана*. Запрос нужно отправить в один конкретный момент — когда пользователь нажимает кнопку. Он должен происходить только *при этом взаимодействии*. Удалите второй эффект и перенесите POST-запрос в обработчик события:

```js {12-13}
function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // ✅ Good: This logic runs because the component was displayed
  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_form' });
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    // ✅ Good: Event-specific logic is in the event handler
    post('/api/register', { firstName, lastName });
  }
  // ...
}
```

Решая, поместить логику в обработчик события или эффект, прежде всего спросите себя, _что именно вызывает её с точки зрения пользователя_. Если причина — конкретное взаимодействие, оставьте логику в обработчике. Если причина — пользователь _видит_ компонент на экране, оставьте её в эффекте.

### Цепочки вычислений {/*chains-of-computations*/}

Иногда возникает желание выстроить цепочку эффектов, каждый из которых корректирует часть состояния на основе другого состояния:

```js {7-29}
function Game() {
  const [card, setCard] = useState(null);
  const [goldCardCount, setGoldCardCount] = useState(0);
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);

  // 🔴 Avoid: Chains of Effects that adjust the state solely to trigger each other
  useEffect(() => {
    if (card !== null && card.gold) {
      setGoldCardCount(c => c + 1);
    }
  }, [card]);

  useEffect(() => {
    if (goldCardCount > 3) {
      setRound(r => r + 1)
      setGoldCardCount(0);
    }
  }, [goldCardCount]);

  useEffect(() => {
    if (round > 5) {
      setIsGameOver(true);
    }
  }, [round]);

  useEffect(() => {
    alert('Good game!');
  }, [isGameOver]);

  function handlePlaceCard(nextCard) {
    if (isGameOver) {
      throw Error('Game already ended.');
    } else {
      setCard(nextCard);
    }
  }

  // ...
```

В этом коде две проблемы.

Первая — он очень неэффективен: между каждым вызовом `set` компонент и его дочерние компоненты должны повторно рендериться. В худшем случае из примера (`setCard` → рендеринг → `setGoldCardCount` → рендеринг → `setRound` → рендеринг → `setIsGameOver` → рендеринг) поддерево рендерится три лишних раза.

Вторая проблема проявится, когда требования изменятся: написанная вами «цепочка» может перестать им соответствовать. Представьте, что вы добавляете просмотр истории ходов. Для этого нужно задавать каждой переменной состояния значение из прошлого. Но если задать `card` прошлое значение, цепочка эффектов снова сработает и изменит отображаемые данные. Такой код часто оказывается жёстким и хрупким.

В этом случае лучше вычислять всё возможное во время рендеринга, а состояние менять в обработчике события:

```js {6-7,14-26}
function Game() {
  const [card, setCard] = useState(null);
  const [goldCardCount, setGoldCardCount] = useState(0);
  const [round, setRound] = useState(1);

  // ✅ Calculate what you can during rendering
  const isGameOver = round > 5;

  function handlePlaceCard(nextCard) {
    if (isGameOver) {
      throw Error('Game already ended.');
    }

    // ✅ Calculate all the next state in the event handler
    setCard(nextCard);
    if (nextCard.gold) {
      if (goldCardCount < 3) {
        setGoldCardCount(goldCardCount + 1);
      } else {
        setGoldCardCount(0);
        setRound(round + 1);
        if (round === 5) {
          alert('Good game!');
        }
      }
    }
  }

  // ...
```

Так намного эффективнее. Кроме того, если вы добавите просмотр истории ходов, теперь можно будет задавать каждой переменной состояния значение из прошлого хода, не запуская цепочку эффектов, которая корректирует остальные значения. Если нужно повторно использовать логику в нескольких обработчиках событий, [вынесите её в функцию](#sharing-logic-between-event-handlers) и вызывайте эту функцию из обработчиков.

Помните, что внутри обработчиков событий [состояние ведёт себя как снимок.](/learn/state-as-a-snapshot) Например, даже после вызова `setRound(round + 1)` переменная `round` будет содержать значение на момент нажатия кнопки. Если для вычислений нужно следующее значение, задайте его явно, например `const nextRound = round + 1`.

В некоторых случаях следующее состояние нельзя вычислить непосредственно в обработчике события. Например, представьте форму с несколькими раскрывающимися списками, где варианты следующего списка зависят от выбранного значения предыдущего. Тогда цепочка эффектов уместна, поскольку вы синхронизируетесь с сетью.

### Инициализация приложения {/*initializing-the-application*/}

Некоторая логика должна выполняться только один раз при загрузке приложения.

Может возникнуть желание поместить её в эффект верхнеуровневого компонента:

```js {2-6}
function App() {
  // 🔴 Avoid: Effects with logic that should only ever run once
  useEffect(() => {
    loadDataFromLocalStorage();
    checkAuthToken();
  }, []);
  // ...
}
```

Но вскоре вы обнаружите, что в режиме разработки он [выполняется дважды.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development) Это может вызвать проблемы: например, функция может инвалидировать токен аутентификации, потому что не рассчитана на повторный вызов. В целом компоненты должны устойчиво переносить повторное монтирование. Это относится и к верхнеуровневому компоненту `App`.

На практике в продакшене компонент, возможно, и не будет повторно монтироваться. Но соблюдение одинаковых ограничений во всех компонентах упрощает перемещение и повторное использование кода. Если логика должна выполняться *один раз за загрузку приложения*, а не *один раз за монтирование компонента*, добавьте переменную верхнего уровня, отслеживающую, выполнялась ли она:

```js {1,5-6,10}
let didInit = false;

function App() {
  useEffect(() => {
    if (!didInit) {
      didInit = true;
      // ✅ Only runs once per app load
      loadDataFromLocalStorage();
      checkAuthToken();
    }
  }, []);
  // ...
}
```

Можно также выполнить инициализацию при загрузке модуля, до рендеринга приложения:

```js {1,5}
if (typeof window !== 'undefined') { // Check if we're running in the browser.
   // ✅ Only runs once per app load
  checkAuthToken();
  loadDataFromLocalStorage();
}

function App() {
  // ...
}
```

Код верхнего уровня выполняется один раз при импорте компонента, даже если компонент в итоге не будет отрендерен. Чтобы импорт произвольных компонентов не замедлялся и не приводил к неожиданному поведению, не злоупотребляйте этим способом. Инициализацию всего приложения оставляйте модулям корневых компонентов, например `App.js`, или точке входа приложения.

### Оповещение родительских компонентов об изменениях состояния {/*notifying-parent-components-about-state-changes*/}

Допустим, вы пишете компонент `Toggle` с внутренним состоянием `isOn`, которое может быть `true` или `false`. Переключить его можно несколькими способами (нажатием или перетаскиванием). Нужно оповещать родительский компонент при каждом изменении внутреннего состояния `Toggle`, поэтому вы добавляете событие `onChange` и вызываете его из эффекта:

```js {4-7}
function Toggle({ onChange }) {
  const [isOn, setIsOn] = useState(false);

  // 🔴 Avoid: The onChange handler runs too late
  useEffect(() => {
    onChange(isOn);
  }, [isOn, onChange])

  function handleClick() {
    setIsOn(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      setIsOn(true);
    } else {
      setIsOn(false);
    }
  }

  // ...
}
```

Как и раньше, это не лучший вариант. Сначала `Toggle` обновляет состояние, и React обновляет экран. Затем React запускает эффект, который вызывает переданную родителем функцию `onChange`. После этого родительский компонент обновляет своё состояние, начиная новый проход рендеринга. Лучше выполнить всё за один проход.

Удалите эффект и обновляйте состояние *обоих* компонентов в одном обработчике события:

```js {5-7,11,16,18}
function Toggle({ onChange }) {
  const [isOn, setIsOn] = useState(false);

  function updateToggle(nextIsOn) {
    // ✅ Good: Perform all updates during the event that caused them
    setIsOn(nextIsOn);
    onChange(nextIsOn);
  }

  function handleClick() {
    updateToggle(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      updateToggle(true);
    } else {
      updateToggle(false);
    }
  }

  // ...
}
```

При таком подходе компонент `Toggle` и его родитель обновляют состояние во время обработки события. React [объединяет обновления](/learn/queueing-a-series-of-state-updates) разных компонентов, поэтому будет только один проход рендеринга.

Возможно, получится вовсе удалить состояние и получать `isOn` от родителя:

```js {1,2}
// ✅ Also good: the component is fully controlled by its parent
function Toggle({ isOn, onChange }) {
  function handleClick() {
    onChange(!isOn);
  }

  function handleDragEnd(e) {
    if (isCloserToRightEdge(e)) {
      onChange(true);
    } else {
      onChange(false);
    }
  }

  // ...
}
```

[Подъём состояния](/learn/sharing-state-between-components) позволяет родительскому компоненту полностью управлять `Toggle`, переключая собственное состояние. Родителю придётся содержать больше логики, зато состояние в целом будет проще контролировать. Если вы пытаетесь синхронизировать две разные переменные состояния, попробуйте поднять состояние выше!

### Передача данных родителю {/*passing-data-to-the-parent*/}

Этот компонент `Child` получает данные и затем передаёт их компоненту `Parent` в эффекте:

```js {9-14}
function Parent() {
  const [data, setData] = useState(null);
  // ...
  return <Child onFetched={setData} />;
}

function Child({ onFetched }) {
  const data = useSomeAPI();
  // 🔴 Avoid: Passing data to the parent in an Effect
  useEffect(() => {
    if (data) {
      onFetched(data);
    }
  }, [onFetched, data]);
  // ...
}
```

В React данные передаются от родительских компонентов дочерним. Если на экране что-то не так, можно проследить источник информации вверх по цепочке компонентов, пока не найдётся компонент, передающий неверный пропс или хранящий неверное состояние. Когда дочерние компоненты обновляют состояние родительских в эффектах, поток данных становится очень сложно отследить. Поскольку одни и те же данные нужны и родителю, и дочернему компоненту, пусть данные получает родительский компонент и [передаёт их вниз] дочернему:

```js {4-5}
function Parent() {
  const data = useSomeAPI();
  // ...
  // ✅ Good: Passing data down to the child
  return <Child data={data} />;
}

function Child({ data }) {
  // ...
}
```

Так проще, а поток данных остаётся предсказуемым: данные передаются от родителя дочернему компоненту.

### Подписка на внешнее хранилище {/*subscribing-to-an-external-store*/}

Иногда компоненту нужно подписаться на данные вне состояния React. Источником может быть сторонняя библиотека или встроенный API браузера. Поскольку такие данные могут изменяться без ведома React, компонент нужно подписать на них вручную. Часто для этого используют эффект, например:

```js {2-17}
function useOnlineStatus() {
  // Not ideal: Manual store subscription in an Effect
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function updateState() {
      setIsOnline(navigator.onLine);
    }

    updateState();

    window.addEventListener('online', updateState);
    window.addEventListener('offline', updateState);
    return () => {
      window.removeEventListener('online', updateState);
      window.removeEventListener('offline', updateState);
    };
  }, []);
  return isOnline;
}

function ChatIndicator() {
  const isOnline = useOnlineStatus();
  // ...
}
```

Здесь компонент подписывается на внешнее хранилище данных (в данном случае — на API браузера `navigator.onLine`). Поскольку этого API нет на сервере (и его нельзя использовать для исходного HTML), изначально состояние равно `true`. Каждый раз, когда значение хранилища меняется в браузере, компонент обновляет своё состояние.

Хотя эффекты часто используют для этого, в React есть специальный хук для подписки на внешнее хранилище, и предпочтительнее использовать его. Удалите эффект и замените его вызовом [`useSyncExternalStore`](/reference/react/useSyncExternalStore):

```js {11-16}
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function useOnlineStatus() {
  // ✅ Good: Subscribing to an external store with a built-in Hook
  return useSyncExternalStore(
    subscribe, // React won't resubscribe for as long as you pass the same function
    () => navigator.onLine, // How to get the value on the client
    () => true // How to get the value on the server
  );
}

function ChatIndicator() {
  const isOnline = useOnlineStatus();
  // ...
}
```

Такой подход менее подвержен ошибкам, чем ручная синхронизация изменяемых данных с состоянием React с помощью эффекта. Обычно для этого пишут пользовательский хук вроде `useOnlineStatus()` выше, чтобы не повторять код в каждом компоненте. [Подробнее о подписке компонентов React на внешние хранилища данных.](/reference/react/useSyncExternalStore)

### Получение данных {/*fetching-data*/}

Во многих приложениях эффекты запускают получение данных. Часто пишут такой эффект:

```js {5-10}
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    // 🔴 Avoid: Fetching without cleanup logic
    fetchResults(query, page).then(json => {
      setResults(json);
    });
  }, [query, page]);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}
```

Переносить этот запрос в обработчик события *не нужно*.

Может показаться, что это противоречит предыдущим примерам, где логику нужно было помещать в обработчики. Но причина запроса — не само *событие ввода текста*. Поисковое поле часто заполняется из URL, и пользователь может переходить назад и вперёд, не меняя значение поля.

Неважно, откуда взялись `page` и `query`. Пока компонент отображается, нужно поддерживать [синхронизацию](/learn/synchronizing-with-effects) `results` с сетевыми данными для текущих `page` и `query`. Именно поэтому здесь уместен эффект.

Однако в коде выше есть ошибка. Представьте, что вы быстро вводите `"hello"`. Тогда `query` изменится с `"h"` на `"he"`, `"hel"`, `"hell"` и `"hello"`. Это запустит несколько отдельных запросов, но порядок получения ответов не гарантирован. Например, ответ для `"hell"` может прийти *после* ответа для `"hello"`. Поскольку последним сработает `setResults()`, на экране окажутся неправильные результаты поиска. Это называется [состоянием гонки](https://en.wikipedia.org/wiki/Race_condition): два запроса «соревновались» и завершились не в ожидаемом порядке.

**Чтобы устранить состояние гонки, добавьте [функцию очистки](/learn/synchronizing-with-effects#fetching-data), которая будет игнорировать устаревшие ответы:**

```js {5,7,9,11-13}
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  useEffect(() => {
    let ignore = false;
    fetchResults(query, page).then(json => {
      if (!ignore) {
        setResults(json);
      }
    });
    return () => {
      ignore = true;
    };
  }, [query, page]);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}
```

Так при получении данных эффектом будут игнорироваться все ответы, кроме последнего запрошенного.

Состояние гонки — не единственная сложность при получении данных. Возможно, потребуется кэшировать ответы (чтобы пользователь мог нажать «Назад» и мгновенно увидеть предыдущий экран), получать данные на сервере (чтобы в исходном HTML уже были данные, а не индикатор загрузки) и избегать сетевых каскадов (чтобы дочерний компонент мог получить данные, не ожидая ответа на запрос каждого родителя).

**Эти проблемы характерны для любых библиотек пользовательского интерфейса, а не только для React. Решить их непросто, поэтому современные [фреймворки](/learn/creating-a-react-app#full-stack-frameworks) предлагают более эффективные встроенные способы получать данные, чем запросы в эффектах.**

Если вы не используете фреймворк (и не хотите создавать свой), но хотите упростить получение данных в эффектах, вынесите логику запроса в пользовательский хук, как в примере:

```js {4}
function SearchResults({ query }) {
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ query, page });
  const results = useData(`/api/search?${params}`);

  function handleNextPageClick() {
    setPage(page + 1);
  }
  // ...
}

function useData(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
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
  }, [url]);
  return data;
}
```

Вероятно, также понадобится обработка ошибок и отслеживание загрузки содержимого. Такой хук можно написать самостоятельно или воспользоваться одним из множества решений экосистемы React. **Сам по себе этот подход не будет таким же эффективным, как встроенный механизм получения данных во фреймворке, но вынесенная в пользовательский хук логика упростит переход на более эффективную стратегию в будущем.**

В целом, когда приходится писать эффекты, подумайте, нельзя ли вынести какую-нибудь функцию в пользовательский хук с более декларативным API, предназначенным специально для этой задачи, как `useData` выше. Чем меньше в компонентах прямых вызовов `useEffect`, тем проще поддерживать приложение.

<Recap>

- Если что-то можно вычислить во время рендеринга, эффект не нужен.
- Чтобы кэшировать дорогие вычисления, добавьте `useMemo` вместо `useEffect`.
- Чтобы сбросить состояние всего дерева компонентов, передайте ему другой `key`.
- Чтобы сбросить часть состояния при изменении пропса, задайте новое состояние во время рендеринга.
- Код, который запускается потому, что компонент *показан* пользователю, должен быть в эффектах; остальной код — в обработчиках событий.
- Если нужно обновить состояние нескольких компонентов, лучше сделать это за одно событие.
- Если вы пытаетесь синхронизировать переменные состояния разных компонентов, подумайте о подъёме состояния.
- С помощью эффектов можно получать данные, но для защиты от состояния гонки нужно добавить очистку.

</Recap>

<Challenges>

#### Преобразование данных без эффектов {/*transform-data-without-effects*/}

Компонент `TodoList` ниже показывает список задач. Когда отмечен флажок «Показывать только активные задачи», выполненные задачи не отображаются. Внизу списка при этом всегда указано количество ещё не выполненных задач.

Упростите этот компонент, удалив всё ненужное состояние и эффекты.

<Sandpack>

```js {expectedErrors: {'react-compiler': [12, 16, 20]}}
import { useState, useEffect } from 'react';
import { initialTodos, createTodo } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [activeTodos, setActiveTodos] = useState([]);
  const [visibleTodos, setVisibleTodos] = useState([]);
  const [footer, setFooter] = useState(null);

  useEffect(() => {
    setActiveTodos(todos.filter(todo => !todo.completed));
  }, [todos]);

  useEffect(() => {
    setVisibleTodos(showActive ? activeTodos : todos);
  }, [showActive, todos, activeTodos]);

  useEffect(() => {
    setFooter(
      <footer>
        {activeTodos.length} todos left
      </footer>
    );
  }, [activeTodos]);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
      {footer}
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

<Hint>

Если что-то можно вычислить во время рендеринга, для этого не нужны ни состояние, ни обновляющий его эффект.

</Hint>

<Solution>

В этом примере есть только две необходимые части состояния: список `todos` и переменная состояния `showActive`, которая показывает, отмечен ли флажок. Все остальные переменные состояния [избыточны](/learn/choosing-the-state-structure#avoid-redundant-state) — их можно вычислять во время рендеринга. Сюда относится и нижняя подпись: её можно сразу перенести в окружающий JSX как `footer`.

В итоге код должен выглядеть так:

<Sandpack>

```js
import { useState } from 'react';
import { initialTodos, createTodo } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
      <footer>
        {activeTodos.length} todos left
      </footer>
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

</Solution>

#### Кэширование вычисления без эффектов {/*cache-a-calculation-without-effects*/}

В этом примере фильтрация задач вынесена в отдельную функцию `getVisibleTodos()`. Внутри неё есть вызов `console.log()`, позволяющий увидеть, когда вызывается функция. Переключите «Показывать только активные задачи» и убедитесь, что `getVisibleTodos()` запускается снова. Это ожидаемо: при выборе отображаемых задач меняется список видимых задач.

Ваша задача — удалить эффект, который заново вычисляет список `visibleTodos` в компоненте `TodoList`. При этом нужно сделать так, чтобы ввод текста в поле не вызывал повторный запуск `getVisibleTodos()` и не приводил к новым записям в консоли.

<Hint>

Можно добавить вызов `useMemo`, чтобы кэшировать список видимых задач. Есть и другое, менее очевидное решение.

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [11]}}
import { useState, useEffect } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [text, setText] = useState('');
  const [visibleTodos, setVisibleTodos] = useState([]);

  useEffect(() => {
    setVisibleTodos(getVisibleTodos(todos, showActive));
  }, [todos, showActive]);

  function handleAddClick() {
    setText('');
    setTodos([...todos, createTodo(text)]);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

<Solution>

Удалите переменную состояния и эффект, а затем добавьте вызов `useMemo`, чтобы кэшировать результат `getVisibleTodos()`:

<Sandpack>

```js
import { useState, useMemo } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const [text, setText] = useState('');
  const visibleTodos = useMemo(
    () => getVisibleTodos(todos, showActive),
    [todos, showActive]
  );

  function handleAddClick() {
    setText('');
    setTodos([...todos, createTodo(text)]);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

Теперь `getVisibleTodos()` будет вызываться только при изменении `todos` или `showActive`. Ввод текста меняет только переменную состояния `text`, поэтому вызов `getVisibleTodos()` не запускается.

Есть и другое решение, для которого `useMemo` не нужен. Переменная состояния `text` никак не может повлиять на список задач, поэтому форму `NewTodo` можно вынести в отдельный компонент и переместить переменную состояния `text` внутрь него:

<Sandpack>

```js
import { useState, useMemo } from 'react';
import { initialTodos, createTodo, getVisibleTodos } from './todos.js';

export default function TodoList() {
  const [todos, setTodos] = useState(initialTodos);
  const [showActive, setShowActive] = useState(false);
  const visibleTodos = getVisibleTodos(todos, showActive);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={showActive}
          onChange={e => setShowActive(e.target.checked)}
        />
        Show only active todos
      </label>
      <NewTodo onAdd={newTodo => setTodos([...todos, newTodo])} />
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </li>
        ))}
      </ul>
    </>
  );
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('');

  function handleAddClick() {
    setText('');
    onAdd(createTodo(text));
  }

  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={handleAddClick}>
        Add
      </button>
    </>
  );
}
```

```js src/todos.js
let nextId = 0;
let calls = 0;

export function getVisibleTodos(todos, showActive) {
  console.log(`getVisibleTodos() was called ${++calls} times`);
  const activeTodos = todos.filter(todo => !todo.completed);
  const visibleTodos = showActive ? activeTodos : todos;
  return visibleTodos;
}

export function createTodo(text, completed = false) {
  return {
    id: nextId++,
    text,
    completed
  };
}

export const initialTodos = [
  createTodo('Get apples', true),
  createTodo('Get oranges', true),
  createTodo('Get carrots'),
];
```

```css
label { display: block; }
input { margin-top: 10px; }
```

</Sandpack>

Это решение тоже соответствует требованиям. При вводе текста обновляется только переменная состояния `text`. Поскольку переменная состояния `text` находится в дочернем компоненте `NewTodo`, родительский `TodoList` повторно не рендерится. Поэтому ввод текста не вызывает `getVisibleTodos()`. (Эта функция всё же вызовется, если `TodoList` повторно отрендерится по другой причине.)

</Solution>

#### Сброс состояния без эффектов {/*reset-state-without-effects*/}

Компонент `EditContact` получает через пропс `savedContact` объект контакта с полями `{ id, name, email }`. Попробуйте изменить значения в полях имени и электронной почты. При нажатии «Сохранить» кнопка контакта над формой обновится и покажет новое имя. При нажатии «Сбросить» все несохранённые изменения в форме будут отменены. Взаимодействуйте с интерфейсом, чтобы понять, как он работает.

При выборе контакта с помощью кнопок вверху форма сбрасывается и показывает данные выбранного контакта. Сейчас это сделано с помощью эффекта внутри `EditContact.js`. Удалите эффект и найдите другой способ сбрасывать форму при изменении `savedContact.id`.

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        savedContact={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js hidden
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js {expectedErrors: {'react-compiler': [8, 9]}} src/EditContact.js active
import { useState, useEffect } from 'react';

export default function EditContact({ savedContact, onSave }) {
  const [name, setName] = useState(savedContact.name);
  const [email, setEmail] = useState(savedContact.email);

  useEffect(() => {
    setName(savedContact.name);
    setEmail(savedContact.email);
  }, [savedContact]);

  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: savedContact.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(savedContact.name);
        setEmail(savedContact.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

<Hint>

Было бы удобно сообщить React, что при изменении `savedContact.id` форма `EditContact` по сути принадлежит _другому контакту_ и не должна сохранять состояние. Вспомните, есть ли для этого подходящий способ.

</Hint>

<Solution>

Разделите компонент `EditContact` на два. Переместите всё состояние формы во внутренний компонент `EditForm`. Экспортируйте внешний компонент `EditContact` и передайте `savedContact.id` в качестве `key` внутреннему компоненту `EditForm`. В результате при выборе другого контакта `EditForm` сбросит состояние формы и заново создаст DOM.

<Sandpack>

```js src/App.js hidden
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        savedContact={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js hidden
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js active
import { useState } from 'react';

export default function EditContact(props) {
  return (
    <EditForm
      {...props}
      key={props.savedContact.id}
    />
  );
}

function EditForm({ savedContact, onSave }) {
  const [name, setName] = useState(savedContact.name);
  const [email, setEmail] = useState(savedContact.email);

  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: savedContact.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(savedContact.name);
        setEmail(savedContact.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

</Solution>

#### Отправка формы без эффектов {/*submit-a-form-without-effects*/}

Компонент `Form` позволяет отправить сообщение другу. При отправке формы переменная состояния `showForm` получает значение `false`. Это запускает эффект, вызывающий `sendMessage(message)` и отправляющий сообщение (его можно увидеть в консоли). После отправки появляется диалог «Спасибо» с кнопкой «Открыть чат», которая возвращает к форме.

Пользователи приложения отправляют слишком много сообщений. Чтобы немного усложнить общение, вы решили сначала показывать диалог «Спасибо», а не форму. Измените начальное значение переменной состояния `showForm` с `true` на `false`. Как только вы это сделаете, в консоль выведется пустое сообщение. В этой логике что-то не так!

В чём корень проблемы? Как её исправить?

<Hint>

Сообщение должно отправляться _потому, что_ пользователь увидел диалог «Спасибо»? Или всё наоборот?

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Form() {
  const [showForm, setShowForm] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!showForm) {
      sendMessage(message);
    }
  }, [showForm, message]);

  function handleSubmit(e) {
    e.preventDefault();
    setShowForm(false);
  }

  if (!showForm) {
    return (
      <>
        <h1>Thanks for using our services!</h1>
        <button onClick={() => {
          setMessage('');
          setShowForm(true);
        }}>
          Open chat
        </button>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit" disabled={message === ''}>
        Send
      </button>
    </form>
  );
}

function sendMessage(message) {
  console.log('Sending message: ' + message);
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

<Solution>

Переменная состояния `showForm` определяет, показывать форму или диалог «Спасибо». Но сообщение нужно отправлять не потому, что диалог «Спасибо» был _показан_. Его нужно отправлять потому, что пользователь _отправил форму_. Удалите вводящий в заблуждение эффект и перенесите вызов `sendMessage` в обработчик события `handleSubmit`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Form() {
  const [showForm, setShowForm] = useState(true);
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setShowForm(false);
    sendMessage(message);
  }

  if (!showForm) {
    return (
      <>
        <h1>Thanks for using our services!</h1>
        <button onClick={() => {
          setMessage('');
          setShowForm(true);
        }}>
          Open chat
        </button>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit" disabled={message === ''}>
        Send
      </button>
    </form>
  );
}

function sendMessage(message) {
  console.log('Sending message: ' + message);
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

Обратите внимание: в этом варианте сообщение отправляется только при _отправке формы_ (это событие). Код работает одинаково, независимо от того, равно ли начальное значение `showForm` `true` или `false`. (Задайте ему значение `false` и убедитесь, что новых записей в консоли не появилось.)

</Solution>

</Challenges>
