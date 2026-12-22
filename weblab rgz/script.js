const products = [
  {
    "id": 1,
    "name": "Кейс для макияжа SHANY",
    "category": "Декоративная косметика",
    "price": 4490,
    "description": "Набор декоративной косметики: 31 предмет в многоуровневом кейсе.",
    "image": "images/kos1.webp"
  },
  {
    "id": 2,
    "name": "Набор юной принцессы",
    "category": "Детская косметика",
    "price": 1890,
    "description": "Подарочный набор из 45 предметов с аксессуарами для создания украшений.",
    "image": "images/kos2.webp"
  },
  {
    "id": 3,
    "name": "Набор ухода Myéva 4 в 1",
    "category": "Наборы ухода",
    "price": 2590,
    "description": "Подарочный комплект: мицеллярная вода, гель для умывания, тоник-гидролат и крем.",
    "image": "images/kos3.webp"
  },
  {
    "id": 4,
    "name": "Коллекция для тела L’Cosmetics",
    "category": "Наборы ухода",
    "price": 3290,
    "description": "Коллекция ароматных средств для ухода за телом, включая гели, скрабы и спрей.",
    "image": "images/kos4.webp"
  },
  {
    "id": 5,
    "name": "Подарочный набор для макияжа",
    "category": "Декоративная косметика",
    "price": 2190,
    "description": "Комплект с 18 оттенками теней, консилером, тушью, четырьмя помадами, карандашом для бровей и подводкой.",
    "image": "images/kos5.webp"
  },
  {
    "id": 6,
    "name": "Подарочная коллекция Ecomake",
    "category": "Наборы ухода",
    "price": 2890,
    "description": "Подарочная подборка косметики Ecomake: пудра, масло для ногтей и дополнительные средства.",
    "image": "images/kos6.webp"
  }
];
const STORE = "cosmetics";
const $ = selector => document.querySelector(selector);
const money = value => value.toLocaleString('ru-RU') + ' ₽';
const get = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(STORE + '-' + key)) ?? fallback; }
    catch { return fallback; }
};
const put = (key, value) => {
    try { localStorage.setItem(STORE + '-' + key, JSON.stringify(value)); } catch {}
};
const photo = product => '<div class="photo"><img src="' + product.image + '" alt="' + product.name + '"></div>';

// 1. Светлая и тёмная тема.
function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === 'dark';
    $('#theme-toggle').textContent = dark ? 'Светлая тема' : 'Тёмная тема';
    $('#theme-toggle').setAttribute('aria-pressed', String(dark));
    put('theme', theme);
}
applyTheme(get('theme', 'light') === 'dark' ? 'dark' : 'light');
$('#theme-toggle').addEventListener('click', () =>
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
);

// 2. Создание карточек каталога.
function createProductCard(product) {
    const article = document.createElement('article');
    article.className = 'product-card';
    article.innerHTML = photo(product) + '<div class="product-body"><p class="product-category">' +
        product.category + '</p><h3>' + product.name + '</h3><strong class="price">' +
        money(product.price) + '</strong><div class="product-actions"><button type="button" class="outline" data-detail="' +
        product.id + '">Подробнее</button><button type="button" data-buy="' + product.id +
        '">В корзину</button></div></div>';
    return article;
}
function fillGrid(target, list) {
    target.replaceChildren(...list.map(createProductCard));
}
if ($('#featured')) fillGrid($('#featured'), [products[0], products[2], products[4]]);

// 3. Поиск, фильтрация, сортировка.
if ($('#product-list')) {
    const search = $('#product-search'), category = $('#category'), sort = $('#sort');
    const chosen = new URLSearchParams(location.search).get('category');
    if ([...category.options].some(option => option.value === chosen)) category.value = chosen;
    const renderProducts = () => {
        const query = search.value.toLowerCase().trim();
        const filtered = products.filter(product =>
            product.name.toLowerCase().includes(query) &&
            (category.value === 'all' || product.category === category.value));
        if (sort.value === 'asc') filtered.sort((a,b) => a.price - b.price);
        if (sort.value === 'desc') filtered.sort((a,b) => b.price - a.price);
        if (sort.value === 'name') filtered.sort((a,b) => a.name.localeCompare(b.name, 'ru'));
        fillGrid($('#product-list'), filtered);
        $('#result-count').textContent = 'Найдено: ' + filtered.length;
        $('#no-results').hidden = filtered.length !== 0;
    };
    search.addEventListener('input', renderProducts);
    category.addEventListener('change', renderProducts);
    sort.addEventListener('change', renderProducts);
    renderProducts();
}

// 4. Корзина и сумма.
const stored = get('cart', {});
let cart = {};
if (stored && typeof stored === 'object') {
    for (const product of products) {
        const qty = stored[product.id];
        if (Number.isInteger(qty) && qty > 0) cart[product.id] = Math.min(qty, 99);
    }
}
function renderCart() {
    const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    $('#cart-count').textContent = count;
    if ($('#cart-items')) {
        const rows = products.filter(product => cart[product.id]);
        $('#cart-items').innerHTML = rows.map(product =>
            '<article class="cart-row"><div><strong>' + product.name + '</strong><p>' +
            money(product.price * cart[product.id]) + '</p></div><div class="quantity"><button type="button" class="outline" data-change="-1" data-id="' +
            product.id + '" aria-label="Уменьшить количество">−</button><span>' + cart[product.id] +
            '</span><button type="button" class="outline" data-change="1" data-id="' +
            product.id + '" aria-label="Увеличить количество">+</button></div></article>'
        ).join('');
        $('#cart-empty').hidden = count > 0;
        $('#cart-total').textContent = money(rows.reduce((sum,p) => sum + p.price * cart[p.id], 0));
        $('#clear-cart').disabled = count === 0;
    }
    put('cart', cart);
}
let noticeTimer;
function notify(message) {
    $('#toast').textContent = message;
    $('#toast').hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { $('#toast').hidden = true; }, 2500);
}
function changeCart(id, amount) {
    if (!products.some(product => product.id === id)) return;
    const next = Math.min(99, (cart[id] || 0) + amount);
    if (next <= 0) delete cart[id]; else cart[id] = next;
    renderCart();
}
renderCart();
if ($('#clear-cart')) $('#clear-cart').addEventListener('click', () => { cart = {}; renderCart(); });

// 5. Модальное окно с полной информацией.
const dialog = $('#product-dialog');
function showProduct(id) {
    const product = products.find(item => item.id === id);
    if (!product) return;
    $('#modal-content').innerHTML = photo(product) + '<div><p class="product-category">' + product.category +
        '</p><h2>' + product.name + '</h2><p>' + product.description + '</p><p class="price">' +
        money(product.price) + '</p><button type="button" data-buy="' + id + '">В корзину</button></div>';
    dialog.showModal();
}
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.detail) showProduct(Number(button.dataset.detail));
    if (button.dataset.buy) {
        changeCart(Number(button.dataset.buy), 1);
        if (dialog.open) dialog.close();
        notify('Товар добавлен в корзину');
    }
    if (button.dataset.change) changeCart(Number(button.dataset.id), Number(button.dataset.change));
});

// 6. Галерея, выбор слайда и видео.
if ($('#slide-photo')) {
    let index = 0;
    function showSlide(next) {
        index = (next + products.length) % products.length;
        const product = products[index];
        $('#slide-photo').innerHTML = photo(product);
        $('#slide-caption').textContent = product.name + ' — ' + product.description;
        $('#slide-number').textContent = (index + 1) + ' / ' + products.length;
        [...$('#dots').children].forEach((dot,i) => {
            dot.classList.toggle('active', i === index);
            dot.setAttribute('aria-pressed', String(i === index));
        });
    }
    products.forEach((product,i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label','Слайд ' + (i + 1) + ': ' + product.name);
        dot.addEventListener('click',() => showSlide(i));
        $('#dots').append(dot);
    });
    $('#prev').addEventListener('click', () => showSlide(index - 1));
    $('#next').addEventListener('click', () => showSlide(index + 1));
    showSlide(0);
    let localURL;
    $('#local-video').addEventListener('change', event => {
        const file = event.target.files[0];
        if (!file) return;
        if (localURL) URL.revokeObjectURL(localURL);
        localURL = URL.createObjectURL(file);
        $('video').src = localURL;
    });
}

// 7. Валидация формы обратной связи.
if ($('#feedback')) {
    const form = $('#feedback'), fields = form.elements;
    fields.budget.addEventListener('input', () => $('#budget-value').value = money(Number(fields.budget.value)));
    function showError(name, message) {
        form.querySelector('[data-error="' + name + '"]').textContent = message;
        const control = form.querySelector('[name="' + name + '"]');
        if (control) control.setAttribute('aria-invalid', String(Boolean(message)));
        return Boolean(message);
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        const now = new Date();
        const today = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
        const file = fields.attachment.files[0];
        const issues = {
            name: fields.name.value.trim().length < 2 ? 'Введите не менее двух символов.' : '',
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim()) ? '' : 'Введите корректный email.',
            phone: /^\+?\d{10,15}$/.test(fields.phone.value.trim()) ? '' : 'Введите от 10 до 15 цифр, можно с +.',
            subject: fields.subject.value ? '' : 'Выберите тему.',
            delivery: fields.delivery.value ? '' : 'Укажите способ получения.',
            date: fields.date.value && fields.date.value < today ? 'Выберите сегодняшнюю или будущую дату.' : '',
            attachment: file && (file.size > 5*1024*1024 || !(file.type.startsWith('image/') || file.type === 'application/pdf')) ? 'Выберите изображение или PDF размером до 5 МБ.' : '',
            message: fields.message.value.trim().length < 10 ? 'Введите не менее 10 символов.' : '',
            agree: fields.agree.checked ? '' : 'Подтвердите согласие.'
        };
        let invalid = false;
        for (const [name,message] of Object.entries(issues)) if (showError(name,message)) invalid = true;
        $('#form-status').textContent = invalid ? 'Исправьте ошибки в форме.' : 'Проверка пройдена! Учебная заявка заполнена правильно. Данные не отправлены.';
        $('#form-status').className = invalid ? 'error-text' : 'success-text';
    });
}
