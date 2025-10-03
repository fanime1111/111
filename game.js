// Игровое состояние
const gameState = {
    year: 2025,
    month: 1,
    money: 10000,
    maxMoney: 50000,
    energyProduction: 500,
    energyConsumption: 500,
    ecology: 75,
    speed: 'normal',
    isPaused: false,
    buildings: [],
    cities: [],
    initialConsumption: 500,
    targetReduction: 0.3, // 30% reduction target
    gameEnded: false,
    monthlyIncome: 0,
    monthlyExpenses: 0
};

// Типы зданий
const buildingTypes = {
    coal: {
        name: '🏭 Угольная ТЭС',
        cost: 3000,
        production: 200,
        pollution: 25,
        consumption: 0,
        income: 150,  // Доход в месяц
        maintenance: 50,  // Расходы на обслуживание
        description: 'Дешевая, но загрязняющая. Доход: 150/мес',
        color: '#6B7280'
    },
    gas: {
        name: '🔥 Газовая ТЭС',
        cost: 4000,
        production: 150,
        pollution: 15,
        consumption: 0,
        income: 120,  // Доход в месяц
        maintenance: 40,
        description: 'Средняя эффективность. Доход: 120/мес',
        color: '#EF4444'
    },
    nuclear: {
        name: '☢️ АЭС',
        cost: 10000,
        production: 500,
        pollution: 5,
        consumption: 0,
        income: 400,  // Доход в месяц
        maintenance: 100,
        description: 'Высокая мощность. Доход: 400/мес',
        color: '#8B5CF6'
    },
    hydro: {
        name: '💧 ГЭС',
        cost: 6000,
        production: 100,
        pollution: 0,
        consumption: 0,
        income: 100,  // Доход в месяц
        maintenance: 25,
        description: 'Чистая энергия. Доход: 100/мес',
        color: '#3B82F6'
    },
    solar: {
        name: '☀️ Солнечная станция',
        cost: 2000,
        production: 50,
        pollution: 0,
        consumption: 0,
        income: 60,  // Доход в месяц
        maintenance: 10,
        description: 'Экологичная энергия. Доход: 60/мес',
        color: '#F59E0B'
    },
    wind: {
        name: '💨 Ветровая станция',
        cost: 2500,
        production: 75,
        pollution: 0,
        consumption: 0,
        income: 80,  // Доход в месяц
        maintenance: 15,
        description: 'Чистая энергия. Доход: 80/мес',
        color: '#10B981'
    },
    efficiency: {
        name: '🏢 Энергоэффективное здание',
        cost: 1500,
        production: 0,
        pollution: -5,
        consumption: -30,
        income: -100,  // Расходы в месяц (отрицательный доход)
        maintenance: 0,
        description: 'Снижает потребление. Расходы: 100/мес',
        color: '#059669'
    },
    smartgrid: {
        name: '🔌 Умная сеть',
        cost: 3000,
        production: 0,
        pollution: -10,
        consumption: -50,
        income: -150,  // Расходы в месяц (отрицательный доход)
        maintenance: 0,
        description: 'Оптимизирует энергию. Расходы: 150/мес',
        color: '#7C3AED'
    }
};

// Скорости игры (миллисекунды на месяц)
const gameSpeeds = {
    pause: null,
    veryslow: 15000,  // 3 минуты на год (15 сек на месяц)
    slow: 10000,       // 2 минуты на год
    normal: 5000,      // 1 минута на год
    fast: 2500,        // 30 секунд на год
    veryfast: 1000     // 12 секунд на год
};

// Города Беларуси (стилизованные координаты)
const belarusCities = [
    { name: 'Минск', lat: 53.9, lng: 27.5667, population: 2000000, baseConsumption: 150 },
    { name: 'Гомель', lat: 52.4345, lng: 30.9754, population: 500000, baseConsumption: 50 },
    { name: 'Могилев', lat: 53.8985, lng: 30.3321, population: 350000, baseConsumption: 35 },
    { name: 'Витебск', lat: 55.1904, lng: 30.2049, population: 350000, baseConsumption: 35 },
    { name: 'Гродно', lat: 53.6693, lng: 23.8131, population: 350000, baseConsumption: 35 },
    { name: 'Брест', lat: 52.0975, lng: 23.6877, population: 340000, baseConsumption: 34 },
    { name: 'Бобруйск', lat: 53.1384, lng: 29.2214, population: 200000, baseConsumption: 20 },
    { name: 'Барановичи', lat: 53.1327, lng: 26.0139, population: 170000, baseConsumption: 17 },
    { name: 'Борисов', lat: 54.2279, lng: 28.5097, population: 140000, baseConsumption: 14 },
    { name: 'Пинск', lat: 52.1229, lng: 26.0951, population: 130000, baseConsumption: 13 },
    { name: 'Орша', lat: 54.5081, lng: 30.4172, population: 115000, baseConsumption: 12 },
    { name: 'Мозырь', lat: 52.0495, lng: 29.2456, population: 110000, baseConsumption: 11 },
    { name: 'Солигорск', lat: 52.7876, lng: 27.5415, population: 100000, baseConsumption: 15 },
    { name: 'Новополоцк', lat: 55.5333, lng: 28.6167, population: 100000, baseConsumption: 20 }
];

// Инициализация карты
let map;
let cityMarkers = [];
let buildingMarkers = [];
let selectedCity = null;
let gameInterval = null;
let miniChart = null;

function initMap() {
    // Создаем карту с центром на Беларуси
    map = L.map('map', {
        center: [53.7, 27.95],
        zoom: 7,
        minZoom: 6,
        maxZoom: 9,
        zoomControl: false
    });

    // Добавляем стилизованный тайловый слой
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // Добавляем контроль зума в правый нижний угол
    L.control.zoom({
        position: 'bottomright'
    }).addTo(map);

    // Инициализируем города
    initCities();
}

function initCities() {
    belarusCities.forEach(city => {
        const cityData = {
            ...city,
            buildings: [],
            currentConsumption: city.baseConsumption,
            currentProduction: 0,
            efficiency: 1.0
        };
        
        gameState.cities.push(cityData);
        
        // Создаем маркер города
        const icon = L.divIcon({
            className: 'city-marker',
            html: `
                <div class="relative">
                    <div class="absolute -top-2 -left-2 w-8 h-8 bg-blue-500 rounded-full opacity-30 animate-ping"></div>
                    <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg cursor-pointer hover:scale-110 transition-transform">
                        🏙️
                    </div>
                    <div class="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded shadow text-xs font-semibold whitespace-nowrap">
                        ${city.name}
                    </div>
                </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });
        
        const marker = L.marker([city.lat, city.lng], { icon })
            .addTo(map)
            .on('click', () => openBuildMenu(cityData));
        
        cityMarkers.push(marker);
    });
}

function openBuildMenu(city) {
    selectedCity = city;
    const modal = document.getElementById('buildModal');
    const optionsContainer = document.getElementById('buildingOptions');
    
    // Очищаем предыдущие опции
    optionsContainer.innerHTML = '';
    
    // Добавляем опции строительства
    Object.entries(buildingTypes).forEach(([key, building]) => {
        const canAfford = gameState.money >= building.cost;
        const div = document.createElement('div');
        div.className = `p-4 border-2 rounded-lg cursor-pointer transition-all ${
            canAfford 
                ? 'border-gray-300 hover:border-blue-500 hover:shadow-lg' 
                : 'border-gray-200 opacity-50 cursor-not-allowed'
        }`;
        
        div.innerHTML = `
            <div class="flex items-start justify-between mb-2">
                <h4 class="font-bold text-lg">${building.name}</h4>
                <span class="text-sm font-bold ${canAfford ? 'text-green-600' : 'text-red-600'}">
                    💰 ${building.cost}
                </span>
            </div>
            <p class="text-sm text-gray-600 mb-2">${building.description}</p>
            <div class="space-y-1 text-xs">
                ${building.production > 0 ? `<div>⚡ Производство: <span class="font-bold text-blue-600">+${building.production} МВт</span></div>` : ''}
                ${building.consumption < 0 ? `<div>📉 Потребление: <span class="font-bold text-green-600">${building.consumption} МВт</span></div>` : ''}
                ${building.pollution > 0 ? `<div>💨 Загрязнение: <span class="font-bold text-red-600">-${building.pollution}%</span></div>` : ''}
                ${building.pollution < 0 ? `<div>🌿 Очистка: <span class="font-bold text-green-600">+${Math.abs(building.pollution)}%</span></div>` : ''}
            </div>
        `;
        
        if (canAfford) {
            div.onclick = () => buildStructure(key, building);
        }
        
        optionsContainer.appendChild(div);
    });
    
    // Показываем модальное окно
    modal.classList.remove('hidden');
}

function closeBuildModal() {
    document.getElementById('buildModal').classList.add('hidden');
    selectedCity = null;
}

function buildStructure(type, building) {
    if (gameState.money < building.cost) {
        showTooltip('Недостаточно средств для строительства!', 'error');
        return;
    }
    
    // Списываем деньги
    gameState.money -= building.cost;
    
    // Добавляем здание в город
    const buildingData = {
        type: type,
        ...building,
        cityName: selectedCity.name,
        built: gameState.year + (gameState.month / 12)
    };
    
    selectedCity.buildings.push(buildingData);
    gameState.buildings.push(buildingData);
    
    // Обновляем производство и потребление
    gameState.energyProduction += building.production;
    gameState.energyConsumption += building.consumption;
    
    // Обновляем экологию
    if (building.pollution !== 0) {
        gameState.ecology = Math.max(0, Math.min(100, gameState.ecology - building.pollution));
    }
    
    // Добавляем визуальный маркер на карту рядом с городом
    addBuildingMarker(selectedCity, buildingData);
    
    // Обновляем UI
    updateUI();
    closeBuildModal();
    
    // Показываем подсказку
    showTooltip(`${building.name} построено в городе ${selectedCity.name}!`, 'success');
}

function addBuildingMarker(city, building) {
    // Создаем маркер здания рядом с городом
    const offset = 0.1 + (city.buildings.length - 1) * 0.05;
    const angle = (city.buildings.length - 1) * 60;
    const rad = angle * Math.PI / 180;
    
    const lat = city.lat + offset * Math.cos(rad);
    const lng = city.lng + offset * Math.sin(rad);
    
    const icon = L.divIcon({
        className: 'building-marker',
        html: `
            <div class="w-6 h-6 rounded-full flex items-center justify-center text-sm shadow-lg" 
                 style="background-color: ${building.color}">
                ${building.name.split(' ')[0]}
            </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });
    
    const marker = L.marker([lat, lng], { icon })
        .addTo(map)
        .bindPopup(`
            <div class="p-2">
                <strong>${building.name}</strong><br>
                Город: ${city.name}<br>
                Построено: ${Math.floor(building.built)}
            </div>
        `);
    
    buildingMarkers.push(marker);
}

function updateUI() {
    // Обновляем год
    document.getElementById('currentYear').textContent = `${gameState.year}.${String(gameState.month).padStart(2, '0')}`;
    
    // Обновляем ресурсы (десктоп)
    document.getElementById('money').textContent = gameState.money.toFixed(0);
    document.getElementById('energy').textContent = `${gameState.energyProduction} МВт`;
    document.getElementById('energyProduction').textContent = gameState.energyProduction;
    document.getElementById('energyConsumption').textContent = gameState.energyConsumption;
    document.getElementById('ecology').textContent = `${gameState.ecology.toFixed(0)}%`;
    
    // Обновляем прогресс-бары
    const moneyPercent = Math.min(100, (gameState.money / gameState.maxMoney) * 100);
    document.getElementById('moneyBar').style.width = `${moneyPercent}%`;
    
    const energyPercent = Math.min(100, (gameState.energyProduction / Math.max(gameState.energyConsumption, 1)) * 50);
    document.getElementById('energyBar').style.width = `${energyPercent}%`;
    document.getElementById('ecologyBar').style.width = `${gameState.ecology}%`;
    
    // Обновляем мобильные элементы
    if (document.getElementById('moneyMobile')) {
        document.getElementById('moneyMobile').textContent = gameState.money.toFixed(0);
        document.getElementById('energyMobile').textContent = `${gameState.energyProduction} МВт`;
        document.getElementById('ecologyMobile').textContent = `${gameState.ecology.toFixed(0)}%`;
        document.getElementById('moneyBarMobile').style.width = `${moneyPercent}%`;
        document.getElementById('energyBarMobile').style.width = `${energyPercent}%`;
        document.getElementById('ecologyBarMobile').style.width = `${gameState.ecology}%`;
        document.getElementById('incomeMobile').textContent = gameState.monthlyIncome || 0;
        document.getElementById('expensesMobile').textContent = gameState.monthlyExpenses || 0;
    }
    
    // Обновляем прогресс игры
    const progress = ((gameState.year - 2025) + (gameState.month - 1) / 12) / 5 * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
    
    // Обновляем дни до конца
    const monthsLeft = (2030 - gameState.year) * 12 - (gameState.month - 1);
    const daysElement = document.getElementById('daysLeft');
    if (daysElement) {
        daysElement.textContent = monthsLeft * 30;
    }
    
    // Обновляем график
    updateMiniChart();
}

function getMonthName(month) {
    const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                   'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    return months[month - 1];
}

function updateMiniChart() {
    const ctx = document.getElementById('miniChart').getContext('2d');
    
    if (!miniChart) {
        miniChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Потребление',
                    data: [],
                    borderColor: 'rgb(239, 68, 68)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Производство',
                    data: [],
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            boxWidth: 10,
                            font: {
                                size: 10
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            font: {
                                size: 9
                            }
                        }
                    },
                    x: {
                        ticks: {
                            font: {
                                size: 9
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Добавляем новые данные
    const label = `${gameState.year}/${gameState.month}`;
    if (miniChart.data.labels.length > 12) {
        miniChart.data.labels.shift();
        miniChart.data.datasets[0].data.shift();
        miniChart.data.datasets[1].data.shift();
    }
    
    miniChart.data.labels.push(label);
    miniChart.data.datasets[0].data.push(gameState.energyConsumption);
    miniChart.data.datasets[1].data.push(gameState.energyProduction);
    miniChart.update();
}

function gameLoop() {
    if (gameState.isPaused || gameState.gameEnded) return;
    
    // Увеличиваем месяц
    gameState.month++;
    
    // Ежемесячные доходы и расходы
    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    
    gameState.buildings.forEach(building => {
        // Доходы от станций или расходы на эффективность
        if (building.income) {
            if (building.income > 0) {
                monthlyIncome += building.income;
            } else {
                monthlyExpenses += Math.abs(building.income);
            }
        }
        // Расходы на обслуживание
        if (building.maintenance) {
            monthlyExpenses += building.maintenance;
        }
    });
    
    gameState.monthlyIncome = monthlyIncome;
    gameState.monthlyExpenses = monthlyExpenses;
    gameState.money += monthlyIncome - monthlyExpenses;
    
    // Ограничение минимального баланса
    if (gameState.money < 0) {
        gameState.money = 0;
        showTooltip('⚠️ Бюджет исчерпан! Необходимо увеличить доходы!', 'error');
    }
    
    if (gameState.month > 12) {
        gameState.month = 1;
        gameState.year++;
        
        // Годовой бонус/штраф за баланс энергии
        const energyBalance = gameState.energyProduction - gameState.energyConsumption;
        if (energyBalance > 0) {
            const bonus = energyBalance * 5;
            gameState.money += bonus;
            showTooltip(`🎆 Годовой бонус за избыток энергии: +${bonus}`, 'success');
        } else if (energyBalance < 0) {
            const penalty = Math.abs(energyBalance * 10);
            gameState.money = Math.max(0, gameState.money - penalty);
            showTooltip(`⚠️ Штраф за дефицит энергии: -${penalty}`, 'error');
        }
        
        // Естественный рост потребления
        if (gameState.buildings.filter(b => b.type === 'efficiency' || b.type === 'smartgrid').length === 0) {
            gameState.energyConsumption += 10;
        }
    }
    
    // Проверяем условие победы/поражения
    if (gameState.year >= 2030) {
        endGame();
    }
    
    updateUI();
}

function endGame() {
    gameState.gameEnded = true;
    clearInterval(gameInterval);
    
    const reductionPercent = ((gameState.initialConsumption - gameState.energyConsumption) / gameState.initialConsumption) * 100;
    const success = reductionPercent >= 30;
    
    const resultsDiv = document.getElementById('gameResults');
    resultsDiv.innerHTML = `
        <div class="text-2xl mb-4">
            ${success ? '🎉 Победа!' : '😔 Не удалось достичь цели'}
        </div>
        <div class="space-y-2 text-left">
            <div class="flex justify-between">
                <span>Снижение потребления:</span>
                <span class="font-bold ${success ? 'text-green-600' : 'text-red-600'}">
                    ${reductionPercent.toFixed(1)}%
                </span>
            </div>
            <div class="flex justify-between">
                <span>Экология:</span>
                <span class="font-bold ${gameState.ecology >= 50 ? 'text-green-600' : 'text-red-600'}">
                    ${gameState.ecology.toFixed(0)}%
                </span>
            </div>
            <div class="flex justify-between">
                <span>Построено объектов:</span>
                <span class="font-bold">${gameState.buildings.length}</span>
            </div>
            <div class="flex justify-between">
                <span>Остаток средств:</span>
                <span class="font-bold text-yellow-600">💰 ${gameState.money.toFixed(0)}</span>
            </div>
        </div>
        ${success ? 
            '<p class="mt-4 text-green-600 font-semibold">Отличная работа! Вы успешно снизили энергопотребление и сохранили баланс!</p>' :
            '<p class="mt-4 text-red-600">Попробуйте еще раз! Стройте больше энергоэффективных зданий и возобновляемых источников энергии.</p>'
        }
    `;
    
    document.getElementById('gameOverModal').classList.remove('hidden');
}

function restartGame() {
    // Сброс состояния игры
    gameState.year = 2025;
    gameState.month = 1;
    gameState.money = 10000;
    gameState.energyProduction = 500;
    gameState.energyConsumption = 500;
    gameState.ecology = 75;
    gameState.buildings = [];
    gameState.gameEnded = false;
    
    // Очистка маркеров зданий
    buildingMarkers.forEach(marker => map.removeLayer(marker));
    buildingMarkers = [];
    
    // Сброс городов
    gameState.cities.forEach(city => {
        city.buildings = [];
        city.currentConsumption = city.baseConsumption;
        city.currentProduction = 0;
        city.efficiency = 1.0;
    });
    
    // Скрываем модальное окно
    document.getElementById('gameOverModal').classList.add('hidden');
    
    // Перезапускаем игру
    updateUI();
    setGameSpeed('normal');
}

function showTooltip(text, type = 'info') {
    const tooltip = document.getElementById('tooltip');
    const tooltipText = document.getElementById('tooltipText');
    
    tooltipText.textContent = text;
    tooltip.classList.remove('hidden');
    
    // Автоматически скрываем через 3 секунды
    setTimeout(() => {
        tooltip.classList.add('hidden');
    }, 3000);
}

function setGameSpeed(speed) {
    // Удаляем активный класс со всех кнопок
    document.querySelectorAll('.speed-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Добавляем активный класс на выбранную кнопку
    const buttonMap = {
        'pause': 'speed-pause',
        'veryslow': 'speed-slow',
        'slow': 'speed-slow',
        'normal': 'speed-normal',
        'fast': 'speed-fast',
        'veryfast': 'speed-veryfast'
    };
    
    document.getElementById(buttonMap[speed]).classList.add('active');
    
    gameState.speed = speed;
    
    // Очищаем предыдущий интервал
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    
    // Устанавливаем новый интервал
    if (speed === 'pause') {
        gameState.isPaused = true;
    } else {
        gameState.isPaused = false;
        const interval = gameSpeeds[speed];
        gameInterval = setInterval(gameLoop, interval);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    updateUI();
    
    // Привязываем обработчики к кнопкам скорости
    document.getElementById('speed-pause').addEventListener('click', () => setGameSpeed('pause'));
    document.getElementById('speed-slow').addEventListener('click', () => setGameSpeed('slow'));
    document.getElementById('speed-normal').addEventListener('click', () => setGameSpeed('normal'));
    document.getElementById('speed-fast').addEventListener('click', () => setGameSpeed('fast'));
    document.getElementById('speed-veryfast').addEventListener('click', () => setGameSpeed('veryfast'));
    
    // Запускаем игру с обычной скоростью
    setGameSpeed('normal');
    
    // Показываем начальную подсказку
    setTimeout(() => {
        showTooltip('💡 Кликните на город, чтобы построить энергетический объект!');
    }, 2000);
    
    // Адаптивная высота для мобильных устройств
    setViewportHeight();
    window.addEventListener('resize', setViewportHeight);
});

// Мобильные функции
function toggleMobileSidebar() {
    const sidebar = document.getElementById('mobileSidebar');
    const overlay = document.getElementById('mobileOverlay');
    
    if (sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    } else {
        sidebar.classList.add('active');
        overlay.classList.add('active');
    }
}

function setSpeed(speed) {
    setGameSpeed(speed);
    toggleMobileSidebar();
}

function openBuildMenuMobile() {
    // Открываем меню строительства для первого города
    if (gameState.cities.length > 0) {
        openBuildMenu(gameState.cities[0]);
    }
}

function showStatsMobile() {
    const reduction = ((gameState.initialConsumption - gameState.energyConsumption) / gameState.initialConsumption) * 100;
    showTooltip(`📊 Снижение: ${reduction.toFixed(1)}% | Цель: -30%`, 'info');
}

function showInfoMobile() {
    showTooltip('🎯 Цель: снизить потребление энергии на 30% к 2030 году!', 'info');
}

function setViewportHeight() {
    // Фикс для правильной высоты на мобильных устройствах
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

