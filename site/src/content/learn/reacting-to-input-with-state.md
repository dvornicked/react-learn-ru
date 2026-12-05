---
title: Реакция на ввод с помощью состояния
---

<Intro>

React предоставляет декларативный способ управления пользовательским интерфейсом. Вместо прямого управления отдельными его частями вы описываете различные состояния, в которых может находиться компонент, и переключаете их в ответ на действия пользователя. Это похоже на то, как дизайнеры думают об интерфейсе.

</Intro>

<YouWillLearn>

* Чем декларативное программирование интерфейсов отличается от императивного
* Как перечислить различные визуальные состояния компонента
* Как запускать переходы между визуальными состояниями из кода

</YouWillLearn>

## Декларативный и императивный подходы {/*how-declarative-ui-compares-to-imperative*/}

Проектируя взаимодействие с интерфейсом, вы, вероятно, думаете о том, как он *изменяется* в ответ на действия пользователя. Рассмотрим форму для отправки ответа:

* Когда пользователь вводит текст, кнопка «Отправить» **становится активной.**
* При нажатии «Отправить» форма и кнопка **становятся неактивными**, появляется **индикатор загрузки.**
* Если запрос к сети выполнен успешно, форма **скрывается**, а вместо неё появляется сообщение **«Спасибо».**
* Если запрос завершился ошибкой, появляется сообщение об ошибке, а форма снова **становится активной.**

В **императивном программировании** эти требования напрямую определяют способ реализации взаимодействия. Нужно точно прописать инструкции для управления интерфейсом в зависимости от того, что только что произошло. Представьте, что вы едете в машине рядом с водителем и по очереди указываете ему, куда поворачивать.

<Illustration src="/images/docs/illustrations/i_imperative-ui-programming.png"  alt="В машине за рулём сидит человек с тревожным выражением лица, олицетворяющий JavaScript. Пассажир приказывает ему выполнять длинную последовательность сложных поворотов." />

Водитель не знает, куда вы хотите попасть, а просто выполняет команды. (Если вы неверно укажете путь, машина приедет не туда!) Этот подход называется *императивным*, потому что вам приходится «командовать» каждым элементом — от индикатора загрузки до кнопки — и объяснять компьютеру, *как* обновить интерфейс.

В этом примере императивного программирования форма создана *без* React. Используется только браузерный [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model):

<Sandpack>

```js src/index.js active
async function handleFormSubmit(e) {
  e.preventDefault();
  disable(textarea);
  disable(button);
  show(loadingMessage);
  hide(errorMessage);
  try {
    await submitForm(textarea.value);
    show(successMessage);
    hide(form);
  } catch (err) {
    show(errorMessage);
    errorMessage.textContent = err.message;
  } finally {
    hide(loadingMessage);
    enable(textarea);
    enable(button);
  }
}

function handleTextareaChange() {
  if (textarea.value.length === 0) {
    disable(button);
  } else {
    enable(button);
  }
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

function enable(el) {
  el.disabled = false;
}

function disable(el) {
  el.disabled = true;
}

function submitForm(answer) {
  // Pretend it's hitting the network.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (answer.toLowerCase() === 'istanbul') {
        resolve();
      } else {
        reject(new Error('Good guess but a wrong answer. Try again!'));
      }
    }, 1500);
  });
}

let form = document.getElementById('form');
let textarea = document.getElementById('textarea');
let button = document.getElementById('button');
let loadingMessage = document.getElementById('loading');
let errorMessage = document.getElementById('error');
let successMessage = document.getElementById('success');
form.onsubmit = handleFormSubmit;
textarea.oninput = handleTextareaChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <h2>City quiz</h2>
  <p>
    What city is located on two continents?
  </p>
  <textarea id="textarea"></textarea>
  <br />
  <button id="button" disabled>Submit</button>
  <p id="loading" style="display: none">Loading...</p>
  <p id="error" style="display: none; color: red;"></p>
</form>
<h1 id="success" style="display: none">That's right!</h1>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
</style>
```

</Sandpack>

Императивное управление интерфейсом вполне подходит для изолированных примеров, но в более сложных системах оно становится всё труднее. Представьте, что нужно обновлять страницу с множеством таких форм. Добавление нового элемента интерфейса или нового взаимодействия потребовало бы внимательно проверять весь существующий код, чтобы не внести ошибку (например, не забыть что-то показать или скрыть).

React создан, чтобы решить эту проблему.

В React вы не управляете интерфейсом напрямую — то есть не включаете и не выключаете компоненты, не показываете и не скрываете их вручную. Вместо этого вы **объявляете, что хотите показать**, а React сам решает, как обновить интерфейс. Представьте, что вы садитесь в такси и сообщаете водителю место назначения, а не указываете каждый поворот. Водитель сам должен доставить вас туда и, возможно, знает более короткий путь!

<Illustration src="/images/docs/illustrations/i_declarative-ui-programming.png" alt="В машине за рулём сидит React. Пассажир просит отвезти его в определённое место на карте, а React сам прокладывает маршрут." />

## Декларативный взгляд на интерфейс {/*thinking-about-ui-declaratively*/}

Выше вы увидели императивную реализацию формы. Чтобы лучше понять подход React, ниже вы заново реализуете этот интерфейс с помощью React:

1. **Определите** разные визуальные состояния компонента.
2. **Выясните**, что вызывает переходы между состояниями.
3. **Представьте** состояние в памяти с помощью `useState`.
4. **Удалите** все необязательные переменные состояния.
5. **Свяжите** обработчики событий с обновлением состояния.

### Шаг 1. Определите визуальные состояния компонента {/*step-1-identify-your-components-different-visual-states*/}

В информатике можно встретить понятие [конечного автомата](https://en.wikipedia.org/wiki/Finite-state_machine), который находится в одном из нескольких «состояний». Если вы работаете с дизайнером, возможно, вы видели макеты разных «визуальных состояний». React находится на пересечении дизайна и информатики, поэтому вдохновляется обоими подходами.

Сначала представьте все возможные «состояния» интерфейса, которые может увидеть пользователь:

* **Пустое:** у формы неактивная кнопка «Отправить».
* **Ввод текста:** кнопка «Отправить» активна.
* **Отправка:** форма полностью неактивна, отображается индикатор загрузки.
* **Успех:** вместо формы показано сообщение «Спасибо».
* **Ошибка:** состояние как при вводе текста, но дополнительно отображается сообщение об ошибке.

Как и дизайнер, сначала создайте «макет» или «заготовки» разных состояний и лишь затем добавляйте логику. Вот макет только визуальной части формы. Его состояние задаётся пропсом `status`, начальное значение которого — `'empty'`:

<Sandpack>

```js
export default function Form({
  status = 'empty'
}) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form>
        <textarea />
        <br />
        <button>
          Submit
        </button>
      </form>
    </>
  )
}
```

</Sandpack>

Пропс можно назвать как угодно, название не принципиально. Замените `status = 'empty'` на `status = 'success'` и посмотрите, как появляется сообщение об успехе. Благодаря макету можно быстро менять интерфейс, прежде чем подключать логику. Ниже показан более проработанный прототип того же компонента, который по-прежнему «управляется» пропсом `status`:

<Sandpack>

```js
export default function Form({
  // Try 'submitting', 'error', 'success':
  status = 'empty'
}) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form>
        <textarea disabled={
          status === 'submitting'
        } />
        <br />
        <button disabled={
          status === 'empty' ||
          status === 'submitting'
        }>
          Submit
        </button>
        {status === 'error' &&
          <p className="Error">
            Good guess but a wrong answer. Try again!
          </p>
        }
      </form>
      </>
  );
}
```

```css
.Error { color: red; }
```

</Sandpack>

<DeepDive>

#### Отображение множества визуальных состояний одновременно {/*displaying-many-visual-states-at-once*/}

Если у компонента много визуальных состояний, удобно показать их все на одной странице:

<Sandpack>

```js src/App.js active
import Form from './Form.js';

let statuses = [
  'empty',
  'typing',
  'submitting',
  'success',
  'error',
];

export default function App() {
  return (
    <>
      {statuses.map(status => (
        <section key={status}>
          <h4>Form ({status}):</h4>
          <Form status={status} />
        </section>
      ))}
    </>
  );
}
```

```js src/Form.js
export default function Form({ status }) {
  if (status === 'success') {
    return <h1>That's right!</h1>
  }
  return (
    <form>
      <textarea disabled={
        status === 'submitting'
      } />
      <br />
      <button disabled={
        status === 'empty' ||
        status === 'submitting'
      }>
        Submit
      </button>
      {status === 'error' &&
        <p className="Error">
          Good guess but a wrong answer. Try again!
        </p>
      }
    </form>
  );
}
```

```css
section { border-bottom: 1px solid #aaa; padding: 20px; }
h4 { color: #222; }
body { margin: 0; }
.Error { color: red; }
```

</Sandpack>

Такие страницы часто называют «живыми руководствами по стилям» или Storybook.

</DeepDive>

### Шаг 2. Определите, что вызывает переходы между состояниями {/*step-2-determine-what-triggers-those-state-changes*/}

Обновления состояния могут запускаться в ответ на два вида входных данных:

* **Действия человека:** нажатие кнопки, ввод в поле, переход по ссылке.
* **События компьютера:** получение ответа от сети, завершение ожидания, загрузка изображения.

<IllustrationBlock>
  <Illustration caption="Действия человека" alt="Палец." src="/images/docs/illustrations/i_inputs1.png" />
  <Illustration caption="События компьютера" alt="Нули и единицы." src="/images/docs/illustrations/i_inputs2.png" />
</IllustrationBlock>

В обоих случаях для обновления интерфейса **нужно задать [переменные состояния](/learn/state-a-components-memory#anatomy-of-usestate).** В разрабатываемой форме состояние нужно менять в ответ на несколько событий:

* **Изменение текста в поле** (действие человека) должно переключать форму между состояниями *«Пустое»* и *«Ввод текста»* в зависимости от того, пусто ли поле.
* **Нажатие кнопки «Отправить»** (действие человека) должно переводить форму в состояние *«Отправка»*.
* **Успешный ответ сети** (событие компьютера) должен переводить её в состояние *«Успех»*.
* **Ошибка сети** (событие компьютера) должна переводить форму в состояние *«Ошибка»* с соответствующим текстом.

<Note>

Обратите внимание: действия человека часто требуют [обработчиков событий](/learn/responding-to-events)!

</Note>

Чтобы наглядно представить этот поток, нарисуйте каждое состояние на бумаге в виде подписанного круга, а каждый переход между двумя состояниями — стрелкой. Так можно набросать множество сценариев и выявить ошибки задолго до реализации.

<DiagramGroup>

<Diagram name="responding_to_input_flow" height={350} width={688} alt="Схема слева направо из пяти узлов. У первого узла с подписью «empty» есть ребро «start typing» к узлу «typing». У него есть ребро «press submit» к узлу «submitting» с двумя исходящими рёбрами. Левое ребро «network error» ведёт к узлу «error», правое «network success» — к узлу «success».">

Состояния формы

</Diagram>

</DiagramGroup>

### Шаг 3. Представьте состояние в памяти с помощью `useState` {/*step-3-represent-the-state-in-memory-with-usestate*/}

Теперь нужно представить визуальные состояния компонента в памяти с помощью [`useState`.](/reference/react/useState) Важна простота: каждая часть состояния — это «подвижный элемент», и **таких элементов должно быть как можно меньше.** С ростом сложности растёт и количество ошибок!

Начните с того, что *обязательно* должно быть в состоянии. Например, нужно хранить ответ `answer`, введённый в поле, и `error` — последнюю ошибку, если она есть:

```js
const [answer, setAnswer] = useState('');
const [error, setError] = useState(null);
```

Затем понадобится переменная состояния, показывающая, какое визуальное состояние нужно отобразить. Обычно представить его в памяти можно несколькими способами, поэтому поэкспериментируйте.

Если сразу не получается выбрать лучший способ, начните с такого количества переменных состояния, чтобы *точно* учесть все возможные визуальные состояния:

```js
const [isEmpty, setIsEmpty] = useState(true);
const [isTyping, setIsTyping] = useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);
const [isSuccess, setIsSuccess] = useState(false);
const [isError, setIsError] = useState(false);
```

Первая идея, скорее всего, будет не лучшей, но это нормально: рефакторинг состояния — часть процесса!

### Шаг 4. Удалите необязательные переменные состояния {/*step-4-remove-any-non-essential-state-variables*/}

Старайтесь не дублировать данные в состоянии и храните только необходимое. Небольшое время, потраченное на изменение структуры состояния, поможет сделать компоненты понятнее, уменьшить дублирование и избежать неожиданных смыслов. Ваша цель — **не допустить состояния памяти, которое не соответствует ни одному допустимому интерфейсу, который должен увидеть пользователь.** (Например, не нужно одновременно показывать сообщение об ошибке и отключать поле ввода — иначе пользователь не сможет исправить ошибку!)

Задайте себе вопросы о переменных состояния:

* **Приводит ли состояние к парадоксу?** Например, `isTyping` и `isSubmitting` не могут одновременно иметь значение `true`. Обычно парадокс означает, что состояние недостаточно ограничено. Для двух булевых значений возможно четыре комбинации, но только три соответствуют допустимым состояниям. Чтобы убрать «невозможную» комбинацию, объедините их в `status`, принимающий одно из трёх значений: `'typing'`, `'submitting'` или `'success'`.
* **Доступна ли эта же информация в другой переменной состояния?** Ещё один парадокс: `isEmpty` и `isTyping` не могут одновременно быть `true`. Если хранить их в разных переменных состояния, они могут рассинхронизироваться и привести к ошибке. К счастью, `isEmpty` можно удалить и вместо него проверять `answer.length === 0`.
* **Можно ли получить эти сведения, проверив противоположное значение другой переменной состояния?** `isError` не нужен: вместо него можно проверить `error !== null`.

После такой очистки остаются три (вместо семи!) *необходимые* переменные состояния:

```js
const [answer, setAnswer] = useState('');
const [error, setError] = useState(null);
const [status, setStatus] = useState('typing'); // 'typing', 'submitting', or 'success'
```

Каждая из них необходима: удаление любой из них нарушит работу.

<DeepDive>

#### Удаление «невозможных» состояний с помощью редьюсера {/*eliminating-impossible-states-with-a-reducer*/}

Этих трёх переменных достаточно, чтобы описать состояние формы. Однако остаются промежуточные состояния, которые не вполне согласуются друг с другом. Например, ненулевое значение `error` не имеет смысла когда `status` равен `'success'`. Чтобы точнее моделировать состояние, можно [вынести его в редьюсер.](/learn/extracting-state-logic-into-a-reducer) Редьюсеры позволяют объединить несколько переменных состояния в один объект и собрать связанную с ними логику в одном месте!

</DeepDive>

### Шаг 5. Свяжите обработчики событий с обновлением состояния {/*step-5-connect-the-event-handlers-to-set-state*/}

Наконец, создайте обработчики событий, которые обновляют состояние. Ниже — итоговая форма со всеми подключёнными обработчиками:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('typing');

  if (status === 'success') {
    return <h1>That's right!</h1>
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    try {
      await submitForm(answer);
      setStatus('success');
    } catch (err) {
      setStatus('typing');
      setError(err);
    }
  }

  function handleTextareaChange(e) {
    setAnswer(e.target.value);
  }

  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form onSubmit={handleSubmit}>
        <textarea
          value={answer}
          onChange={handleTextareaChange}
          disabled={status === 'submitting'}
        />
        <br />
        <button disabled={
          answer.length === 0 ||
          status === 'submitting'
        }>
          Submit
        </button>
        {error !== null &&
          <p className="Error">
            {error.message}
          </p>
        }
      </form>
    </>
  );
}

function submitForm(answer) {
  // Pretend it's hitting the network.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let shouldError = answer.toLowerCase() !== 'lima'
      if (shouldError) {
        reject(new Error('Good guess but a wrong answer. Try again!'));
      } else {
        resolve();
      }
    }, 1500);
  });
}
```

```css
.Error { color: red; }
```

</Sandpack>

Этот код длиннее исходного императивного примера, но намного устойчивее к изменениям. Представляя все взаимодействия как изменения состояния, можно добавлять новые визуальные состояния, не нарушая существующие. Кроме того, можно менять содержимое каждого состояния, не изменяя логику самого взаимодействия.

<Recap>

* Декларативное программирование означает, что для каждого визуального состояния описывается интерфейс, а не задаются подробные команды управления им (императивный подход).
* При разработке компонента:
  1. Определите все его визуальные состояния.
  2. Определите действия человека и события компьютера, вызывающие переходы между состояниями.
  3. Смоделируйте состояние с помощью `useState`.
  4. Удалите необязательное состояние, чтобы избежать ошибок и парадоксов.
  5. Свяжите обработчики событий с обновлением состояния.

</Recap>

<Challenges>

#### Добавление и удаление CSS-класса {/*add-and-remove-a-css-class*/}

При нажатии на изображение удаляйте CSS-класс `background--active` у внешнего `<div>` и добавляйте класс `picture--active` к `<img>`. При повторном нажатии на фон должны восстанавливаться исходные CSS-классы.

Визуально при нажатии на изображение фиолетовый фон должен исчезнуть, а рамка изображения — выделиться. При нажатии за пределами изображения фон должен выделиться, а выделение рамки изображения — исчезнуть.

<Sandpack>

```js
export default function Picture() {
  return (
    <div className="background background--active">
      <img
        className="picture"
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

</Sandpack>

<Solution>

У этого компонента два визуальных состояния: изображение активно и изображение неактивно.

* Когда изображение активно, CSS-классы — `background` и `picture picture--active`.
* Когда изображение неактивно, CSS-классы — `background background--active` и `picture`.

Чтобы запомнить, активно ли изображение, достаточно одной булевой переменной состояния. Исходная задача состояла в удалении или добавлении CSS-классов. Но в React нужно *описать*, что должно быть видно, а не *управлять* элементами интерфейса. Поэтому оба CSS-класса нужно вычислять на основе текущего состояния. Также необходимо [остановить всплытие события](/learn/responding-to-events#stopping-propagation), чтобы нажатие на изображение не засчитывалось как нажатие на фон.

Убедитесь, что версия работает: нажмите на изображение, а затем за его пределами.

<Sandpack>

```js
import { useState } from 'react';

export default function Picture() {
  const [isActive, setIsActive] = useState(false);

  let backgroundClassName = 'background';
  let pictureClassName = 'picture';
  if (isActive) {
    pictureClassName += ' picture--active';
  } else {
    backgroundClassName += ' background--active';
  }

  return (
    <div
      className={backgroundClassName}
      onClick={() => setIsActive(false)}
    >
      <img
        onClick={e => {
          e.stopPropagation();
          setIsActive(true);
        }}
        className={pictureClassName}
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

</Sandpack>

Также можно вернуть два отдельных фрагмента JSX:

<Sandpack>

```js
import { useState } from 'react';

export default function Picture() {
  const [isActive, setIsActive] = useState(false);
  if (isActive) {
    return (
      <div
        className="background"
        onClick={() => setIsActive(false)}
      >
        <img
          className="picture picture--active"
          alt="Rainbow houses in Kampung Pelangi, Indonesia"
          src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
          onClick={e => e.stopPropagation()}
        />
      </div>
    );
  }
  return (
    <div className="background background--active">
      <img
        className="picture"
        alt="Rainbow houses in Kampung Pelangi, Indonesia"
        src="https://react.dev/images/docs/scientists/5qwVYb1.jpeg"
        onClick={() => setIsActive(true)}
      />
    </div>
  );
}
```

```css
body { margin: 0; padding: 0; height: 250px; }

.background {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #eee;
}

.background--active {
  background: #a6b5ff;
}

.picture {
  width: 200px;
  height: 200px;
  border-radius: 10px;
  border: 5px solid transparent;
}

.picture--active {
  border: 5px solid #a6b5ff;
}
```

</Sandpack>

Помните: если два фрагмента JSX описывают одно и то же дерево, их вложенность (первый `<div>` → первый `<img>`) должна совпадать. Иначе при переключении `isActive` всё дерево ниже будет создано заново и [его состояние сбросится.](/learn/preserving-and-resetting-state) Поэтому, если в обоих случаях возвращается похожее дерево JSX, лучше записать его одним фрагментом JSX.

</Solution>

#### Редактор профиля {/*profile-editor*/}

Перед вами небольшая форма, созданная на обычном JavaScript с использованием DOM. Попробуйте с ней поработать, чтобы понять её поведение:

<Sandpack>

```js src/index.js active
function handleFormSubmit(e) {
  e.preventDefault();
  if (editButton.textContent === 'Edit Profile') {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
}

function handleFirstNameChange() {
  firstNameText.textContent = firstNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function handleLastNameChange() {
  lastNameText.textContent = lastNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

У формы два режима: в режиме редактирования видны поля ввода, а в режиме просмотра — только результат. Надпись на кнопке меняется с «Редактировать» на «Сохранить» в зависимости от режима. Когда вы меняете значения полей, приветствие внизу обновляется в реальном времени.

Заново реализуйте форму на React в песочнице ниже. Для удобства разметку уже преобразовали в JSX, но вам нужно показывать и скрывать поля ввода так же, как в исходном примере.

Также убедитесь, что текст внизу обновляется!

<Sandpack>

```js
export default function EditProfile() {
  return (
    <form>
      <label>
        First name:{' '}
        <b>Jane</b>
        <input />
      </label>
      <label>
        Last name:{' '}
        <b>Jacobs</b>
        <input />
      </label>
      <button type="submit">
        Edit Profile
      </button>
      <p><i>Hello, Jane Jacobs!</i></p>
    </form>
  );
}
```

```css
label { display: block; margin-bottom: 20px; }
```

</Sandpack>

<Solution>

Для хранения значений полей понадобятся две переменные состояния: `firstName` и `lastName`. Также нужна переменная `isEditing`, показывающая, нужно ли отображать поля ввода. Переменная `fullName` не нужна: полное имя всегда можно вычислить из `firstName` и `lastName`.

Наконец, используйте [условный рендеринг](/learn/conditional-rendering), чтобы показывать или скрывать поля в зависимости от `isEditing`.

<Sandpack>

```js
import { useState } from 'react';

export default function EditProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState('Jane');
  const [lastName, setLastName] = useState('Jacobs');

  return (
    <form onSubmit={e => {
      e.preventDefault();
      setIsEditing(!isEditing);
    }}>
      <label>
        First name:{' '}
        {isEditing ? (
          <input
            value={firstName}
            onChange={e => {
              setFirstName(e.target.value)
            }}
          />
        ) : (
          <b>{firstName}</b>
        )}
      </label>
      <label>
        Last name:{' '}
        {isEditing ? (
          <input
            value={lastName}
            onChange={e => {
              setLastName(e.target.value)
            }}
          />
        ) : (
          <b>{lastName}</b>
        )}
      </label>
      <button type="submit">
        {isEditing ? 'Save' : 'Edit'} Profile
      </button>
      <p><i>Hello, {firstName} {lastName}!</i></p>
    </form>
  );
}
```

```css
label { display: block; margin-bottom: 20px; }
```

</Sandpack>

Чем это решение отличается от исходного императивного кода?

</Solution>

#### Рефакторинг императивного решения без React {/*refactor-the-imperative-solution-without-react*/}

Вот исходная песочница из предыдущего задания. Она реализована императивно, без React:

<Sandpack>

```js src/index.js active
function handleFormSubmit(e) {
  e.preventDefault();
  if (editButton.textContent === 'Edit Profile') {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
}

function handleFirstNameChange() {
  firstNameText.textContent = firstNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function handleLastNameChange() {
  lastNameText.textContent = lastNameInput.value;
  helloText.textContent = (
    'Hello ' +
    firstNameInput.value + ' ' +
    lastNameInput.value + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

Представьте, что React не существует. Можно ли отрефакторить этот код так, чтобы логика стала менее хрупкой и больше напоминала вариант на React? Как выглядел бы код, если состояние было бы явным, как в React?

Если вы не знаете, с чего начать, в заготовке ниже уже есть большая часть структуры. Заполняя её, добавьте недостающую логику в функцию `updateDOM`. При необходимости обратитесь к исходному коду.

<Sandpack>

```js src/index.js active
let firstName = 'Jane';
let lastName = 'Jacobs';
let isEditing = false;

function handleFormSubmit(e) {
  e.preventDefault();
  setIsEditing(!isEditing);
}

function handleFirstNameChange(e) {
  setFirstName(e.target.value);
}

function handleLastNameChange(e) {
  setLastName(e.target.value);
}

function setFirstName(value) {
  firstName = value;
  updateDOM();
}

function setLastName(value) {
  lastName = value;
  updateDOM();
}

function setIsEditing(value) {
  isEditing = value;
  updateDOM();
}

function updateDOM() {
  if (isEditing) {
    editButton.textContent = 'Save Profile';
    // TODO: show inputs, hide content
  } else {
    editButton.textContent = 'Edit Profile';
    // TODO: hide inputs, show content
  }
  // TODO: update text labels
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

<Solution>

Недостающая логика переключала отображение полей ввода и содержимого и обновляла подписи:

<Sandpack>

```js src/index.js active
let firstName = 'Jane';
let lastName = 'Jacobs';
let isEditing = false;

function handleFormSubmit(e) {
  e.preventDefault();
  setIsEditing(!isEditing);
}

function handleFirstNameChange(e) {
  setFirstName(e.target.value);
}

function handleLastNameChange(e) {
  setLastName(e.target.value);
}

function setFirstName(value) {
  firstName = value;
  updateDOM();
}

function setLastName(value) {
  lastName = value;
  updateDOM();
}

function setIsEditing(value) {
  isEditing = value;
  updateDOM();
}

function updateDOM() {
  if (isEditing) {
    editButton.textContent = 'Save Profile';
    hide(firstNameText);
    hide(lastNameText);
    show(firstNameInput);
    show(lastNameInput);
  } else {
    editButton.textContent = 'Edit Profile';
    hide(firstNameInput);
    hide(lastNameInput);
    show(firstNameText);
    show(lastNameText);
  }
  firstNameText.textContent = firstName;
  lastNameText.textContent = lastName;
  helloText.textContent = (
    'Hello ' +
    firstName + ' ' +
    lastName + '!'
  );
}

function hide(el) {
  el.style.display = 'none';
}

function show(el) {
  el.style.display = '';
}

let form = document.getElementById('form');
let editButton = document.getElementById('editButton');
let firstNameInput = document.getElementById('firstNameInput');
let firstNameText = document.getElementById('firstNameText');
let lastNameInput = document.getElementById('lastNameInput');
let lastNameText = document.getElementById('lastNameText');
let helloText = document.getElementById('helloText');
form.onsubmit = handleFormSubmit;
firstNameInput.oninput = handleFirstNameChange;
lastNameInput.oninput = handleLastNameChange;
```

```js sandbox.config.json hidden
{
  "hardReloadOnChange": true
}
```

```html public/index.html
<form id="form">
  <label>
    First name:
    <b id="firstNameText">Jane</b>
    <input
      id="firstNameInput"
      value="Jane"
      style="display: none">
  </label>
  <label>
    Last name:
    <b id="lastNameText">Jacobs</b>
    <input
      id="lastNameInput"
      value="Jacobs"
      style="display: none">
  </label>
  <button type="submit" id="editButton">Edit Profile</button>
  <p><i id="helloText">Hello, Jane Jacobs!</i></p>
</form>

<style>
* { box-sizing: border-box; }
body { font-family: sans-serif; margin: 20px; padding: 0; }
label { display: block; margin-bottom: 20px; }
</style>
```

</Sandpack>

Написанная вами функция `updateDOM` показывает, что делает React внутри при обновлении состояния. (Впрочем, React также избегает изменений свойств DOM, которые не изменились с предыдущего обновления.)

</Solution>

</Challenges>
