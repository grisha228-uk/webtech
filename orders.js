// Загрузка и отображение истории заказов
let userOrders = [];

// Получение названий блюд по их ID
function getOrderDishes(order) {
    const categories = [
        ['soup_id', 'Суп'],
        ['main_course_id', 'Главное блюдо'],
        ['salad_id', 'Салат'],
        ['drink_id', 'Напиток'],
        ['dessert_id', 'Десерт']
    ];

    return categories
        .filter(([field]) => order[field] !== null)
        .map(([field]) => {
            const dish = dishes.find(d => d.id === order[field]);
            return dish ? dish.name : 'Неизвестное блюдо';
        });
}

// Расчёт стоимости заказа
function getOrderPrice(order) {
    const fields = [
        'soup_id',
        'main_course_id',
        'salad_id',
        'drink_id',
        'dessert_id'
    ];

    return fields.reduce((total, field) => {
        if (order[field] === null) {
            return total;
        }

        const dish = dishes.find(d => d.id === order[field]);

        return total + (dish ? Number(dish.price) : 0);
    }, 0);
}

// Форматирование даты
function formatOrderDate(date) {
    return new Date(date).toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Форматирование доставки
function getDeliveryText(order) {
    if (order.delivery_type === 'by_time') {
        return `К ${order.delivery_time}`;
    }

    return 'Как можно скорее (с 7:00 до 23:00)';
}

// Отображение списка заказов
function renderOrders() {
    const container = document.getElementById('orders-list');

    if (userOrders.length === 0) {
        container.innerHTML = '<p>У вас пока нет заказов.</p>';
        return;
    }

    // Сортируем заказы от новых к старым
    userOrders.sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    );

    let html = '';

    userOrders.forEach((order, index) => {
        const orderDishes = getOrderDishes(order);
        const totalPrice = getOrderPrice(order);

        html += `
            <article class="order-card">
                <div class="order-card__header">
                    <h3>Заказ №${index + 1}</h3>
                    <span>${formatOrderDate(order.created_at)}</span>
                </div>

                <p class="order-card__dishes">
                    <strong>Состав заказа:</strong>
                    ${orderDishes.join(', ')}
                </p>

                <p>
                    <strong>Стоимость:</strong>
                    ${totalPrice}₽
                </p>

                <p>
                    <strong>Доставка:</strong>
                    ${getDeliveryText(order)}
                </p>

                <div class="order-card__buttons">
                    <button type="button" data-action="details" data-id="${order.id}">
                        Подробнее
                    </button>

                    <button type="button" data-action="edit" data-id="${order.id}">
                        Редактирование
                    </button>

                    <button type="button" data-action="delete" data-id="${order.id}">
                        Удаление
                    </button>
                </div>
            </article>
        `;
    });

    container.innerHTML = html;
}


// Открытие окна с подробностями заказа
function showOrderDetails(orderId) {
    const order = userOrders.find(item => item.id === orderId);

    if (!order) {
        alert('Заказ не найден.');
        return;
    }

    const container = document.getElementById('details-content');

    const orderDishes = getOrderDishes(order);
    const totalPrice = getOrderPrice(order);

    const deliveryType = order.delivery_type === 'by_time'
        ? `К ${order.delivery_time}`
        : 'Как можно скорее (с 7:00 до 23:00)';

    container.innerHTML = `
        <p><strong>Номер заказа:</strong> ${userOrders.indexOf(order) + 1}</p>

        <p><strong>Дата оформления:</strong>
            ${formatOrderDate(order.created_at)}
        </p>

        <p><strong>ФИО:</strong> ${order.full_name}</p>

        <p><strong>Email:</strong> ${order.email}</p>

        <p><strong>Телефон:</strong> ${order.phone}</p>

        <p><strong>Адрес доставки:</strong> ${order.delivery_address}</p>

        <p><strong>Состав заказа:</strong>
            ${orderDishes.join(', ')}
        </p>

        <p><strong>Стоимость:</strong> ${totalPrice}₽</p>

        <p><strong>Время доставки:</strong> ${deliveryType}</p>

        <p><strong>Подписка на рассылку:</strong>
            ${order.subscribe ? 'Да' : 'Нет'}
        </p>

        <p><strong>Комментарий:</strong>
            ${order.comment || 'Отсутствует'}
        </p>
    `;

    document.getElementById('details-modal').classList.add('modal--active');
}

// Закрытие окна с подробностями
function closeOrderDetails() {
    document.getElementById('details-modal').classList.remove('modal--active');
}

// ID заказа, который сейчас редактируется
let editingOrderId = null;

// Открытие окна редактирования
function showEditOrder(orderId) {
    const order = userOrders.find(item => item.id === orderId);

    if (!order) {
        alert('Заказ не найден.');
        return;
    }

    editingOrderId = order.id;

    document.getElementById('edit-full-name').value = order.full_name || '';
    document.getElementById('edit-email').value = order.email || '';
    document.getElementById('edit-phone').value = order.phone || '';
    document.getElementById('edit-address').value = order.delivery_address || '';
    document.getElementById('edit-delivery-type').value = order.delivery_type;
    document.getElementById('edit-delivery-time').value =
        order.delivery_time || '';
    document.getElementById('edit-comment').value = order.comment || '';

    document.getElementById('edit-modal').classList.add('modal--active');
}

// Закрытие окна редактирования
function closeEditOrder() {
    document.getElementById('edit-modal').classList.remove('modal--active');
    editingOrderId = null;
}
// ID заказа, который собираемся удалить
let deletingOrderId = null;

// Открытие окна подтверждения удаления
function showDeleteOrder(orderId) {
    const order = userOrders.find(item => item.id === orderId);

    if (!order) {
        alert('Заказ не найден.');
        return;
    }

    deletingOrderId = order.id;

    document.getElementById('delete-message').textContent =
        `Вы действительно хотите удалить заказ №${userOrders.indexOf(order) + 1}?`;

    document.getElementById('delete-modal')
        .classList.add('modal--active');
}

// Закрытие окна удаления
function closeDeleteOrder() {
    document.getElementById('delete-modal')
        .classList.remove('modal--active');

    deletingOrderId = null;
}

// Удаление заказа с сервера
async function deleteOrder() {
    if (deletingOrderId === null) {
        return;
    }

    const orderId = deletingOrderId;

    try {
        const response = await fetch(
            `${API_URL}/labs/api/orders/${orderId}?api_key=${API_KEY}`,
            {
                method: 'DELETE'
            }
        );

        const responseText = await response.text();

        let result = {};

        if (responseText) {
            try {
                result = JSON.parse(responseText);
            } catch {
                result = { error: responseText };
            }
        }

        if (!response.ok || result.error) {
            throw new Error(
                result.error || 'Не удалось удалить заказ.'
            );
        }

        // Повторно загружаем список заказов с сервера
        const refreshResponse = await fetch(
            `${API_URL}/labs/api/orders?api_key=${API_KEY}`
        );

        const refreshResult = await refreshResponse.json();

        if (!refreshResponse.ok || refreshResult.error) {
            throw new Error(
                refreshResult.error || 'Не удалось обновить список заказов.'
            );
        }

        userOrders = refreshResult;

        renderOrders();
        closeDeleteOrder();

        alert('Заказ успешно удалён!');

        console.log('Заказ удалён:', orderId);

    } catch (error) {
        console.error('Ошибка удаления:', error);
        alert(`Ошибка удаления: ${error.message}`);
    }
}
// Отправка изменений на сервер
async function saveOrderChanges(event) {
    event.preventDefault();

    const order = userOrders.find(item => item.id === editingOrderId);

    if (!order) {
        alert('Заказ не найден.');
        return;
    }

    const deliveryType =
        document.getElementById('edit-delivery-type').value;

    const deliveryTime =
        document.getElementById('edit-delivery-time').value;

    if (deliveryType === 'by_time' && !deliveryTime) {
        alert('Укажите время доставки.');
        return;
    }

    // Получаем изменённые значения
    const updatedData = {
        full_name: document.getElementById('edit-full-name').value.trim(),
        email: document.getElementById('edit-email').value.trim(),
        phone: document.getElementById('edit-phone').value.trim(),
        delivery_address: document.getElementById('edit-address').value.trim(),
        delivery_type: deliveryType,
        delivery_time: deliveryType === 'by_time' ? deliveryTime : null,
        comment: document.getElementById('edit-comment').value.trim() || null
    };

    // Оставляем только изменившиеся поля
    const changes = {};

    Object.keys(updatedData).forEach(key => {
        const oldValue = order[key] ?? null;
        const newValue = updatedData[key] ?? null;

        if (oldValue !== newValue) {
            changes[key] = updatedData[key];
        }
    });

    if (Object.keys(changes).length === 0) {
        alert('Вы ничего не изменили.');
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/labs/api/orders/${order.id}?api_key=${API_KEY}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(changes)
            }
        );

        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            result = { error: responseText };
        }

        if (!response.ok || result.error) {
            throw new Error(result.error || 'Не удалось изменить заказ.');
        }

        // Обновляем заказ в локальном списке
        Object.assign(order, changes);

        renderOrders();
        closeEditOrder();

        alert('Заказ успешно изменён!');

        console.log('Заказ изменён:', result);

    } catch (error) {
        console.error('Ошибка редактирования:', error);
        alert(`Ошибка редактирования: ${error.message}`);
    }
}
document.addEventListener('DOMContentLoaded', async function() {
    try {
        await loadDishes();

        const response = await fetch(
            `${API_URL}/labs/api/orders?api_key=${API_KEY}`
        );

        const result = await response.json();

        if (!response.ok || result.error) {
            throw new Error(result.error || 'Ошибка загрузки заказов');
        }

        userOrders = result;

        renderOrders();
                // Обработка нажатий на кнопки заказов
                // Обработка нажатий на кнопки заказов
        document.getElementById('orders-list').addEventListener('click', function(event) {
            const button = event.target.closest('button[data-action]');

            if (!button) return;

            const action = button.dataset.action;
            const orderId = Number(button.dataset.id);

            if (action === 'details') {
                showOrderDetails(orderId);
            }

            if (action === 'edit') {
                showEditOrder(orderId);
            }
            if (action === 'delete') {
                showDeleteOrder(orderId);
            }
        });

        // Обработчики закрытия модального окна
        document.getElementById('details-close')
            .addEventListener('click', closeOrderDetails);

        document.getElementById('details-ok')
            .addEventListener('click', closeOrderDetails);

        // Закрытие при нажатии за пределами окна
        document.getElementById('details-modal')
            .addEventListener('click', function(event) {
                if (event.target === this) {
                    closeOrderDetails();
                }
            });
                // Обработчики редактирования заказа

        document.getElementById('edit-form')
            .addEventListener('submit', saveOrderChanges);

        document.getElementById('edit-close')
            .addEventListener('click', closeEditOrder);

        document.getElementById('edit-cancel')
            .addEventListener('click', closeEditOrder);
        // Обработчики удаления заказа

        document.getElementById('delete-confirm')
            .addEventListener('click', deleteOrder);

        document.getElementById('delete-close')
            .addEventListener('click', closeDeleteOrder);

        document.getElementById('delete-cancel')
            .addEventListener('click', closeDeleteOrder);

        // Закрытие окна при нажатии за его пределами
        document.getElementById('delete-modal')
            .addEventListener('click', function(event) {
                if (event.target === this) {
                    closeDeleteOrder();
                }
            });
        // Закрытие окна редактирования при нажатии за его пределами
        document.getElementById('edit-modal')
            .addEventListener('click', function(event) {
                if (event.target === this) {
                    closeEditOrder();
                }
            });
        console.log('Заказы загружены:', userOrders);

    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);

        document.getElementById('orders-list').innerHTML =
            '<p>Не удалось загрузить историю заказов.</p>';
    }
});
