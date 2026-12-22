// 1. Счётчик.
let clicks = 0;
const display = document.getElementById('count');
document.getElementById('increment').onclick = () => {
    display.value = ++clicks;
};

// 2. Поиск по списку без учёта регистра.
const search = document.getElementById('query');
const items = Array.from(document.querySelectorAll('#fruits li'));
function updateSearch() {
    const value = search.value.toLowerCase().trim();
    for (const item of items) {
        item.hidden = !item.textContent.toLowerCase().includes(value);
    }
    document.getElementById('none').hidden = items.some(item => !item.hidden);
}
search.addEventListener('input', updateSearch);

// 3. Создание карточки из данных товара.
function makeCard(name, price, photo) {
    const article = document.createElement('article');
    article.className = 'card';
    const img = new Image();
    img.src = photo;
    img.alt = name;
    const details = document.createElement('div');
    const heading = document.createElement('h3');
    heading.textContent = name;
    const cost = document.createElement('p');
    cost.textContent = price + ' ₽';
    const action = document.createElement('button');
    action.textContent = 'Купить';
    action.type = 'button';
    action.onclick = () => alert('Вы выбрали: ' + name);
    details.append(heading, cost, action);
    article.append(img, details);
    return article;
}
document.getElementById('showcase').append(makeCard('Блокнот', 450, 'notebook.png'));

// 4. Добавление и удаление задач.
const form = document.getElementById('planner');
const task = document.getElementById('new-task');
const list = document.getElementById('tasks');
function refresh() {
    document.getElementById('empty').hidden = !!list.childElementCount;
}
form.addEventListener('submit', event => {
    event.preventDefault();
    const value = task.value.trim();
    if (!value) return;
    const row = document.createElement('li');
    const caption = document.createElement('span');
    caption.textContent = value;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = 'Удалить';
    row.append(caption, remove);
    list.append(row);
    task.value = '';
    task.focus();
    refresh();
});
list.addEventListener('click', event => {
    if (event.target.matches('.remove')) {
        event.target.parentElement.remove();
        refresh();
    }
});
