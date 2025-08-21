const searchInput = document.getElementById('searchInput'); // Поле ввода для поиска
const searchButton = document.getElementById('searchButton'); // Кнопка поиска
const resetButton = document.getElementById('resetButton'); // Кнопка сброса
//const showAllButton = document.getElementById('showAllButton'); // Кнопка "Показать все"
const listContainer = document.getElementById('listContainer'); // Контейнер для карточек
const lettersContainer = document.getElementById('lettersContainer'); // Контейнер для букв

const link = 'http://localhost:8000/persons/person/${record.id}/'/// её надо будет поменять при переходе на другой домен
let records = [
];

function getPhotoUrl(record) {
    const baseUrl = 'http://localhost:8000';
    const defaultPhoto = `${baseUrl}/static/persons/images/no_photo.png`;
    
    // Все возможные варианты источников фото в порядке приоритета
    const photoSources = [
        record.photo_url,
        record.photo?.url,
        record.photo,
        record.photo_or_default
    ];
    
    // Находим первый валидный источник
    const validSource = photoSources.find(source => 
        source && (typeof source === 'string' || source instanceof String)
    );
    
    // Формируем итоговый URL
    if (!validSource) return defaultPhoto;
    
    return validSource.startsWith('http') ? validSource 
         : validSource.startsWith('/') ? baseUrl + validSource
         : defaultPhoto;
}

// Функция создания элемента карточки
function createListItem(record) {

    const cardEl = document.createElement('div');
    cardEl.className = 'person-card';
    
    const headerDiv = document.createElement('div');
    headerDiv.className = 'person-header';

    const photoImg = document.createElement('img');
    photoImg.className = 'person-photo';
    photoImg.alt = record.full_name || 'Фото';

    // Используем унифицированную функцию getPhotoUrl
    photoImg.src = getPhotoUrl(record);
    photoImg.onerror = () => {
        photoImg.src = getPhotoUrl({}); // При ошибке грузим дефолтное фото
    };

    // Элемент для ФИО
    const nameHeading = document.createElement('h3');
    nameHeading.textContent = record.full_name || 'ФИО не указано';

    headerDiv.appendChild(photoImg);
    headerDiv.appendChild(nameHeading);

    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'person-details';

    if (record.worker) {
        const statusPara = document.createElement('p');
        statusPara.textContent = `Статус: ${record.worker}`;
        detailsDiv.appendChild(statusPara);
    }
    
    if (record.description) {
            const descPara = document.createElement('p');
            descPara.className = 'description-preview';
            descPara.textContent = record.description.length > 150 
                ? record.description.substring(0, 180) + '...' 
                : record.description;
            detailsDiv.appendChild(descPara);
        }
    cardEl.appendChild(headerDiv);
    cardEl.appendChild(detailsDiv);    
        if (record.id) {
        cardEl.style.cursor = 'pointer';
        cardEl.addEventListener('click', () => {
            window.location.href = `http://localhost:8000/persons/person/${record.id}/`;
        });
    }
    return cardEl;
}
//отрисовка списка карточек
function renderList(recordsToRender) {
    listContainer.innerHTML = '';
    
    if (!recordsToRender || recordsToRender.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.textContent = 'Ничего не найдено';
        listContainer.appendChild(emptyMsg);
        return;
    }
    
    recordsToRender.forEach(record => {
        try {
            const card = createListItem(record);
            listContainer.appendChild(card);
        } catch (error) {
            console.error('Ошибка создания карточки:', error, record);
        }
    });
}
// Генерация кнопок букв
function generateLetterButtons() {

    const firstLettersSet = new Set();
    records.forEach(r => {
        if (r.full_name && r.full_name.length > 0) {
            const firstLetter = r.full_name[0].toUpperCase();
            console.log(`Обработка: ${r.full_Name} → Буква: ${firstLetter}`);
            firstLettersSet.add(firstLetter);
        }
    });
    
    const lettersArray = Array.from(firstLettersSet).sort();
    
    lettersContainer.innerHTML = '';
    
    lettersArray.forEach(letter => {

        const btn = document.createElement('button');
        btn.className = 'letter-button';
        btn.textContent = letter;
        btn.style.margin = '0 5px'; // Временный стиль для видимости
        btn.style.padding = '5px 10px';
        btn.style.backgroundColor = '#f0f0f0'; // Яркий цвет для теста
        
        btn.addEventListener('click', () => {
            console.log(`Клик по букве: ${letter}`);
            filterByLetter(letter);
        });
        
        lettersContainer.appendChild(btn);
    });
    
}

// Фильтрация по букве
function filterByLetter(letter) {
        const filtered = records.filter(r => {
        return r.full_name && r.full_name[0].toUpperCase() === letter;
    });
    renderList(filtered);
}

// Обработчики событий
searchButton.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (!query) {
        alert('Введите ФИО для поиска');
        return;
    }
    const filtered = records.filter(r => {
        const fullName = r.full_name ? r.full_name.toLowerCase() : '';
        return fullName.includes(query.toLowerCase());
});

    if (filtered.length === 0) {
        alert('Ничего не найдено');
    } else {
        renderList(filtered);
    }
});
// кнопка сброса
resetButton.addEventListener('click', () => {
    searchInput.value = '';
    renderList(records);
});
//кнопка показать все
/*
showAllButton.addEventListener('click', () => {
    renderList(records);
});*/

// Загрузка данных с сервера
async function loadRecords() {
    try {
        const response = await fetch('http://localhost:8000/api/persons/');
        if (!response.ok) throw new Error('Ошибка сети');
        const data = await response.json();
        records = data; // Обновляем records данными с сервера
        
        return data;

    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        return records; // Возвращаем локальные данные при ошибке
    }
}

// Инициализация страницы
async function init() {
    await loadRecords(); // Загружаем данные
    // Проверка данных перед генерацией кнопок
    if (records.length > 0) {
        console.log('Первая запись:', {
            id: records[0].id,
            full_name: records[0].full_name,
            photo: records[0].photo
        });
    generateLetterButtons();
    renderList(records);
     } else {
        console.warn('Нет данных для отображения');
        lettersContainer.innerHTML = '<p>Нет данных для фильтрации</p>';
    }
}

// Запускаем инициализацию
document.addEventListener('DOMContentLoaded', init);