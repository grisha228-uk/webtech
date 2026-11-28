// Скрипт для отображения блюд на странице

// Маппинг keyword блюд на локальные изображения
const localImages = {
	// Супы
	'gazpacho': 'img/gaspacho.jpg',
	'mushroom_soup': 'img/gribnoj.webp',
	'chicken_soup': 'img/borch.webp',
	'norwegian_soup': 'img/solyanka.webp',
	'tom_yum': 'img/ribniysup.jpg',
	'ramen': 'img/ramen.jpg',

	'fried_potatoes_with_mushrooms': 'img/lisichkikart.png',
	'chicken_cutlets_with_puree': 'img/ribnayakotletapure.jpg',
	'lasagna': 'img/кабачки.webp',
	'shrimp_pasta': 'img/pastaskrevetkami.jpg',
	'fish_cutlet_with_rice': 'img/pepperoni.webp',
	'margherita_pizza': 'img/pizzamargarita.jpg',

	// Салаты
	'caprese': 'img/nuggets.jpg',
	'fries_ketchup': 'img/freepotato.jpg',
	'fries_caesar': 'img/pelmeni.webp',
	'korean_salad': 'img/salatolive.jpg',
	'tuna_salad': 'img/saladwithtuna.jpg',
	'caesar_chicken': 'img/salatcesar.jpg',

	// Напитки
	'orange_juice': 'img/apelsinoviysok.webp',
	'apple_juice': 'img/yablochniysok.jfif',
	'carrot_juice': 'img/granatsok.webp',
	'green_tea': 'img/greentea.jpg',
	'black_tea': 'img/blacktea.jpg',
	'cappuccino': 'img/cappuchino.jpg',

	// Десерты
	'baklava': 'img/macaronpirozhnoe.jpg',
	'donuts3': 'img/donuts.jpg',
	'donuts6': 'img/donuts.jpg',
	'cheesecake': 'img/cheesecake.jpg',
	'chocolate_cake': 'img/chocolatecake.jpg',
	'chocolate_cheesecake': 'img/cheesecakechocolate.jpg',
	'ice_cream': 'img/icecream.jpg'
};

// Маппинг для изменения названий блюд
const dishNameOverrides = {
	// Главные блюда (правильные keyword из API)
	'fried_potatoes_with_mushrooms': 'Жареная картошка с лисичками',
	'chicken_cutlets_with_puree': 'Котлеты из курицы с картофельным пюре',
	'fish_cutlet_with_rice': 'Пицца пепперони',
	'lasagna': 'Фаршированные кабачки',

	// Салаты
	'caprese': 'Наггетсы',
	'korean_salad': 'Оливье',
	'fries_ketchup': 'Картофель фри с кетчупом и майонезом',
	'fries_caesar': 'Пельмени',

	// Супы
	'chicken_soup': 'Борщ',
	'nowegian_soup': 'Солянка',
	'tom_yum': 'Рыбный суп',

	// Десерты
	'baklava': 'Макарон'
};

// Функция для создания HTML-элемента блюда
function createDishElement(dish) {
	const dishDiv = document.createElement('div');
	dishDiv.className = 'dish';
	dishDiv.setAttribute('data-dish', dish.keyword);
	dishDiv.setAttribute('data-kind', dish.kind);

	// Используем локальное изображение, если оно есть
	let imagePath = localImages[dish.keyword] || dish.image;

	// Если не нашли локальное изображение и путь из API начинается с 'images/',
	// пробуем загрузить с сервера
	if (!localImages[dish.keyword] && imagePath.startsWith('images/')) {
		imagePath = `https://web-basics-api-gagashaggy.msk1.amvera.tech/${imagePath}`;
	}

	// Используем переопределенное название, если оно есть
	const dishName = dishNameOverrides[dish.keyword] || dish.name;

	dishDiv.innerHTML = `
		<img src="${imagePath}" alt="${dishName}" class="dish__image">
		<p class="dish__price">${dish.price}₽</p>
		<p class="dish__name">${dishName}</p>
		<p class="dish__weight">${dish.count}</p>
		<button class="dish__button">Добавить</button>
	`;

	return dishDiv;
}

// Функция для отображения блюд по категориям
function displayDishes() {
	// Сортируем блюда по алфавиту
	const sortedDishes = [...dishes].sort((a, b) => a.name.localeCompare(b.name));

	// Получаем контейнеры для каждой категории
	const soupGrid = document.querySelector('.dishes[data-category="soup"] .dishes__grid');
	const mainGrid = document.querySelector('.dishes[data-category="main"] .dishes__grid');
	const drinkGrid = document.querySelector('.dishes[data-category="drink"] .dishes__grid');
	const saladGrid = document.querySelector('.dishes[data-category="salad"] .dishes__grid');
	const dessertGrid = document.querySelector('.dishes[data-category="dessert"] .dishes__grid');

	// Очищаем контейнеры
	if (soupGrid) soupGrid.innerHTML = '';
	if (mainGrid) mainGrid.innerHTML = '';
	if (drinkGrid) drinkGrid.innerHTML = '';
	if (saladGrid) saladGrid.innerHTML = '';
	if (dessertGrid) dessertGrid.innerHTML = '';

	// Добавляем блюда в соответствующие категории
	sortedDishes.forEach(dish => {
		const dishElement = createDishElement(dish);

		if (dish.category === 'soup' && soupGrid) {
			soupGrid.appendChild(dishElement);
		} else if ((dish.category === 'main' || dish.category === 'main_course' || dish.category === 'main-course') && mainGrid) {
			mainGrid.appendChild(dishElement);
		} else if (dish.category === 'drink' && drinkGrid) {
			drinkGrid.appendChild(dishElement);
		} else if (dish.category === 'salad' && saladGrid) {
			saladGrid.appendChild(dishElement);
		} else if (dish.category === 'dessert' && dessertGrid) {
			dessertGrid.appendChild(dishElement);
		}
	});
}

// Асинхронная функция для инициализации страницы
async function initializePage() {
    await loadDishes();

    // Восстанавливаем заказ из localStorage
    restoreSelectedDishes();

    // Отображаем блюда
    displayDishes();

    // Обновляем информацию о заказе
    updateOrderDisplay();
}

// Запускаем загрузку и отображение блюд после загрузки страницы
document.addEventListener('DOMContentLoaded', initializePage);
