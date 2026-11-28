// Скрипт страницы оформления заказа

// Хранилище выбранных блюд
const selectedDishes = {
    soup: null,
    main: null,
    drink: null,
    salad: null,
    dessert: null
};



// Нормализация категории главного блюда
function normalizeCategory(category) {
    if (category === 'main_course' || category === 'main-course') {
        return 'main';
    }
    return category;
}

// Сохранение ID выбранных блюд
function saveSelectedDishes() {
    const selectedIds = Object.values(selectedDishes)
        .filter(dish => dish !== null)
        .map(dish => dish.id);

    localStorage.setItem('selectedDishIds', JSON.stringify(selectedIds));
}

// Восстановление выбранных блюд
function restoreSelectedDishes() {
    const savedIds = JSON.parse(localStorage.getItem('selectedDishIds')) || [];

    Object.keys(selectedDishes).forEach(category => {
        selectedDishes[category] = null;
    });

    savedIds.forEach(id => {
        const dish = dishes.find(d => d.id === id);

        if (dish) {
            const category = normalizeCategory(dish.category);

            if (Object.hasOwn(selectedDishes, category)) {
                selectedDishes[category] = dish;
            }
        }
    });
}

// Получение правильного адреса изображения
function getDishImage(dish) {
    // Сначала ищем локальное изображение по keyword
    if (localImages[dish.keyword]) {
        return localImages[dish.keyword];
    }

    // Если локального изображения нет, используем изображение из API
    if (dish.image && dish.image.startsWith('http')) {
        return dish.image;
    }

    if (dish.image) {
        return `https://web-basics-api-gagashaggy.msk1.amvera.tech/${dish.image}`;
    }

    return 'img/default.jpg';
}

// Отображение карточек выбранных блюд
function updateOrderDishes() {
    const container = document.getElementById('order-dishes');

    if (!container) return;

    const selected = Object.entries(selectedDishes)
        .filter(([category, dish]) => dish !== null);

    if (selected.length === 0) {
        container.innerHTML = `
            <div class="order-dishes-empty">
                <p>Вы пока не выбрали блюда.</p>
                <a href="build-lunch.html">Перейти к выбору блюд</a>
            </div>
        `;
        return;
    }

    let html = '';

    selected.forEach(([category, dish]) => {
        const imageUrl = getDishImage(dish);

        html += `
            <div class="order-dish-card">
                <img
                    src="${imageUrl}"
                    alt="${dish.name}"
                    class="order-dish-card__image"
                >

                <p class="order-dish-card__price">${dish.price}₽</p>

                <p class="order-dish-card__name">${dish.name}</p>

                <p class="order-dish-card__weight">${dish.count || ''}</p>

                <button
                    type="button"
                    class="order-dish-card__button"
                    data-category="${category}"
                >
                    Удалить
                </button>
            </div>
        `;
    });

    container.innerHTML = html;
}

// Удаление блюда
function handleRemoveDish(event) {
    const button = event.target.closest('.order-dish-card__button');

    if (!button) return;

    const category = button.dataset.category;

    selectedDishes[category] = null;

    saveSelectedDishes();
    updateOrderDishes();
    updateOrderDisplay();
}

// Отображение состава заказа и стоимости
function updateOrderDisplay() {
    const orderDisplay = document.getElementById('order-display');

    if (!orderDisplay) return;

    const categories = [
        ['soup', 'Суп'],
        ['main', 'Главное блюдо'],
        ['salad', 'Салат/стартер'],
        ['drink', 'Напиток'],
        ['dessert', 'Десерт']
    ];

    const hasSelection = Object.values(selectedDishes).some(dish => dish !== null);

    if (!hasSelection) {
        orderDisplay.innerHTML = '<p class="order-empty">Ничего не выбрано</p>';
        return;
    }

    let html = '';
    let totalPrice = 0;

    categories.forEach(([category, title]) => {
        const dish = selectedDishes[category];

        if (dish) {
            html += `
                <div class="order-item">
                    <p class="order-item__category">${title}</p>
                    <p class="order-item__name">${dish.name} ${dish.price}₽</p>
                </div>
            `;

            totalPrice += Number(dish.price) || 0;
        } else {
            html += `
                <div class="order-item">
                    <p class="order-item__category">${title}</p>
                    <p class="order-item__empty">Блюдо не выбрано</p>
                </div>
            `;
        }
    });

    html += `
        <div class="order-total">
            <p class="order-total__label">Стоимость заказа</p>
            <p class="order-total__price">${totalPrice}₽</p>
        </div>
    `;

    orderDisplay.innerHTML = html;
}


document.addEventListener('DOMContentLoaded', async function() {
    try {
        await loadDishes();

        restoreSelectedDishes();
        updateOrderDishes();
        updateOrderDisplay();

        document.getElementById('order-dishes')
            .addEventListener('click', handleRemoveDish);

        const orderForm = document.getElementById('order-form');

        if (orderForm) {
            // Обработка сброса формы
            orderForm.addEventListener('reset', function() {
                Object.keys(selectedDishes).forEach(category => {
                    selectedDishes[category] = null;
                });

                localStorage.removeItem('selectedDishIds');

                updateOrderDishes();
                updateOrderDisplay();
            });

            // Подготовка данных перед отправкой
            // Отправка заказа на сервер
            orderForm.addEventListener('submit', async function(event) {
                event.preventDefault();

                const formData = new FormData(orderForm);

                // Проверяем наличие обязательного напитка
                if (!selectedDishes.drink) {
                    alert('Для оформления заказа необходимо выбрать напиток.');
                    return;
                }

                // Получаем выбранный способ доставки
                const deliveryType = formData.get('delivery-time');

                if (!deliveryType) {
                    alert('Выберите способ доставки.');
                    return;
                }

                // Формируем объект заказа
                const orderData = {
                    full_name: formData.get('name').trim(),
                    email: formData.get('email').trim(),
                    subscribe: formData.has('subscribe') ? 1 : 0,
                    phone: formData.get('phone').trim(),
                    delivery_address: formData.get('address').trim(),
                    delivery_type: deliveryType === 'specific-time' ? 'by_time' : 'now',
                    drink_id: selectedDishes.drink.id
                };

                // Добавляем необязательные блюда
                if (selectedDishes.soup) {
                    orderData.soup_id = selectedDishes.soup.id;
                }

                if (selectedDishes.main) {
                    orderData.main_course_id = selectedDishes.main.id;
                }

                if (selectedDishes.salad) {
                    orderData.salad_id = selectedDishes.salad.id;
                }

                if (selectedDishes.dessert) {
                    orderData.dessert_id = selectedDishes.dessert.id;
                }

                // Добавляем время доставки, если выбран конкретный интервал
                if (deliveryType === 'specific-time') {
                    const deliveryTime = formData.get('time');

                    if (!deliveryTime) {
                        alert('Укажите время доставки.');
                        return;
                    }

                    orderData.delivery_time = deliveryTime;
                }

                // Добавляем комментарий, если он заполнен
                const comment = formData.get('comment');

                if (comment && comment.trim()) {
                    orderData.comment = comment.trim();
                }

                try {
                    const response = await fetch(
                        `${API_URL}/labs/api/orders?api_key=${API_KEY}`,
                        {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(orderData)
                        }
                    );

                    const result = await response.json();

                    // Проверяем ответ сервера
                    if (!response.ok || result.error) {
                        throw new Error(result.error || 'Не удалось оформить заказ.');
                    }
                

                    // Удаляем сохранённые блюда только после успешного ответа
                    localStorage.removeItem('selectedDishIds');

                    Object.keys(selectedDishes).forEach(category => {
                        selectedDishes[category] = null;
                    });

                    updateOrderDishes();
                    updateOrderDisplay();

                    orderForm.reset();

                    alert('Заказ успешно оформлен!');

                    console.log('Заказ успешно отправлен:', result);

                } catch (error) {
                    console.error('Ошибка оформления заказа:', error);
                    alert(`Ошибка оформления заказа: ${error.message}`);
                }
            });
        }

    } catch (error) {
        console.error('Ошибка загрузки заказа:', error);
    }
});
