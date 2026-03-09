// Character Selection Panel JavaScript

// Global Character Data
let characterNameInput = ''; // Store the entered character name
let currentCharacterClass = ''; // Store the selected class
let currentCharacterLocation = ''; // Store the selected location

// Character Data (Simulation)
const characters = [
    { id: 1, name: 'WILLIANZ', class: 'Archer', location: 'Eldervale', level: 1 },
    { id: 2, name: 'WILL', class: 'Swordsman', location: 'Stormhaven', level: 1 },
    { id: 3, name: 'WILLIAN', class: 'Mage', location: 'Aethersys', level: 1 }
];

// Backend API URL (PHP endpoint) - Doğrudan dosya yolu
const API_URL = 'http://localhost/api.php'; // PHP backend endpoint

/**
 * Show notification message to user
 * @param {string} message - Notification message
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
function showNotification(message, duration = 3000) {
    console.log('📢 Bildirim:', message);

    // Create notification element if it doesn't exist
    let notification = document.getElementById('notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(212, 175, 55, 0.95);
            color: #0a0805;
            padding: 15px 20px;
            border-radius: 5px;
            font-family: 'Cinzel', serif;
            font-size: 14px;
            z-index: 10000;
            box-shadow: 0 4px 15px rgba(0,0,0,0.5);
            animation: slideIn 0.3s ease;
            border: 1px solid #d4af37;
        `;
        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.style.display = 'block';
    notification.style.opacity = '1';

    clearTimeout(notification.timeout);
    notification.timeout = setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s ease';
        setTimeout(() => {
            notification.style.display = 'none';
            notification.style.transition = 'none';
        }, 300);
    }, duration);
}

/**
 * Backend Communication System
 * Handles all API requests using Fetch API
 */

/**
 * Send character name to PHP backend
 * @param {string} name - Character name
 * @returns {Promise}
 */
async function sendCharacterNameToBackend(name) {
    const payload = {
        action: 'save_character_name',
        name: name,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    };

    try {
        console.log('📤 Backend\'e isim gönderiliyor:', payload);
        console.log('🌐 API URL:', API_URL);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            console.log('⏱️ 5 saniye timeout, fetch iptal ediliyor...');
            controller.abort();
        }, 5000);

        console.log('🔄 Fetch başlatılıyor...');
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        clearTimeout(timeoutId);
        console.log('✅ Fetch yanıtı alındı, status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ Backend yanıtı:', data);

        if (data.success) {
            console.log(`✅ ${name} başarıyla kaydedildi!`);
            return data;
        } else {
            console.warn('Backend uyarısı:', data.message);
        }
    } catch (error) {
        console.warn('⚠️ Backend bağlantısı başarısız (devam ediliyor):', error.message);
        // Return success even if backend fails, for demo/testing
        return { success: true, error: error.message, demo: true };
    }
}

/**
 * Send selected class to PHP backend
 * @param {string} characterName - Character name
 * @param {string} characterClass - Selected class
 * @returns {Promise}
 */
async function sendClassSelectionToBackend(characterName, characterClass) {
    const payload = {
        action: 'save_class_selection',
        name: characterName,
        class: characterClass,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    };

    try {
        console.log('📤 Backend\'e sınıf gönderiliyor:', payload);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ Backend yanıtı:', data);

        if (data.success) {
            showNotification(`${characterClass} sınıfı başarıyla kaydedildi!`);
            return data;
        } else {
            console.warn('Backend uyarısı:', data.message);
        }
    } catch (error) {
        console.warn('⚠️ Backend bağlantısı başarısız (devam ediliyor):', error.message);
        return { success: true, error: error.message, demo: true };
    }
}

/**
 * Send complete character data to PHP backend
 * @param {Object} characterData - Complete character information
 * @returns {Promise}
 */
async function sendCompleteCharacterToBackend(characterData) {
    const payload = {
        action: 'create_character',
        ...characterData,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    };

    try {
        console.log('📤 Backend\'e tam karakter gönderiliyor:', payload);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ Karakter oluşturma başarılı:', data);

        if (data.success) {
            showNotification(`${characterData.name} başarıyla oluşturuldu!`);
            return data;
        } else {
            console.warn('Backend uyarısı:', data.message);
            showNotification(data.message || 'Karakter oluştururken hata oluştu!');
        }
    } catch (error) {
        console.warn('⚠️ Backend bağlantısı başarısız (devam ediliyor):', error.message);
        return { success: true, error: error.message, demo: true };
    }
}

/**
 * Alternative: XMLHttpRequest version (for older browser support)
 * Uncomment if Fetch API is not available
 */
/*
function sendToBackendXHR(endpoint, payload) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_URL}${endpoint}`, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader('Accept', 'application/json');

        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    resolve(data);
                } catch (e) {
                    reject(new Error('Invalid JSON response'));
                }
            } else {
                reject(new Error(`HTTP ${xhr.status}`));
            }
        };

        xhr.onerror = function() {
            reject(new Error('Network error'));
        };

        xhr.send(JSON.stringify(payload));
    });
}
*/

/**
 * Page Transition System
 * Handles transitions between pages with fade effect
 */
function transitionToPage(callback, duration = 500) {
    const transition = document.querySelector('.page-transition');
    transition.classList.add('active');

    setTimeout(() => {
        if (callback) callback();
        setTimeout(() => {
            transition.classList.add('fade-out');
            setTimeout(() => {
                transition.classList.remove('active', 'fade-out');
            }, duration);
        }, 100);
    }, duration);
}

/**
 * Select a character and send to backend
 * @param {number} characterId - The ID of the character
 */
function selectCharacter(characterId) {
    const character = characters.find(c => c.id === characterId);

    if (!character) {
        console.error(`Karakter bulunamadı: ID ${characterId}`);
        return;
    }

    // Log to console
    console.log('=== KARAKTER SEÇİLDİ ===');
    console.log(`Adı: ${character.name}`);
    console.log(`Sınıfı: ${character.class}`);
    console.log(`Bölgesi: ${character.location}`);
    console.log(`Level: ${character.level}`);
    console.log('========================');

    // Set global character data for Stormhaven
    characterNameInput = character.name;
    currentCharacterClass = character.class;
    currentCharacterLocation = character.location;

    // Prepare data for backend
    const characterData = {
        id: character.id,
        name: character.name,
        class: character.class,
        location: character.location,
        level: character.level,
        timestamp: new Date().toISOString()
    };

    // Send to backend (when PHP is ready)
    sendCharacterToBackend(characterData);

    // Navigate to Stormhaven after a short delay
    setTimeout(() => {
        const grid = document.querySelector('.characters-grid');
        grid.classList.remove('fade-out');
        openStormhavenScreen();
        initStormhaven();
    }, 1500);
}

/**
 * Send character data to PHP backend
 * @param {Object} characterData - Character information
 */
function sendCharacterToBackend(characterData) {
    console.log('Backend\'e gönderilecek veri:', characterData);

    // Uncomment below when PHP backend is ready
    /*
    fetch(API_URL + '/select', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(characterData)
    })
    .then(response => response.json())
    .then(data => {
        console.log('Backend yanıtı:', data);
        if (data.success) {
            showNotification('Karakter yükleniyor...');
            // Redirect or load character
        }
    })
    .catch(error => {
        console.error('Backend hatası:', error);
        showNotification('Bağlantı hatası!');
    });
    */
}

/**
 * Save the character name from naming screen
 * @param {string} name - The entered character name
 */
async function saveCharacterName(name) {
    console.log('📝 saveCharacterName çağrıldı, parametre:', name, 'type:', typeof name);

    characterNameInput = name;
    console.log('📝 Global characterNameInput güncellendi:', characterNameInput);

    console.log('=== KARAKTER ADI KAYDEDILDI ===');
    console.log(`Adı: ${name}`);
    console.log(`Tarih: ${new Date().toLocaleString('tr-TR')}`);
    console.log('===============================');

    showNotification(`${name} adlı karakter hazırlanıyor...`);

    // Send character name to backend (with timeout fallback)
    try {
        console.log('⏳ Backend\'e gönderiliyor...');
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), 5000)
        );
        await Promise.race([sendCharacterNameToBackend(name), timeoutPromise]);
        console.log('✅ Backend isteği tamamlandı');
    } catch (error) {
        console.warn('Backend isteği timeout veya hatalı, devam ediliyor:', error.message);
    }

    // Close naming screen and open class selection with page transition
    console.log('🔄 transitionToPage çağrılıyor...');
    setTimeout(() => {
        transitionToPage(() => {
            console.log('🔄 Naming ekranı kapatılıyor ve Class ekranı açılıyor...');
            document.getElementById('namingScreen').classList.remove('active');
            openClassScreen();
        });
    }, 1500);
}

/**
 * Create a new character
 * @param {Object} formData - New character form data
 */
function createNewCharacter(formData) {
    console.log('Yeni karakter oluşturuluyor:', formData);

    const newCharacterData = {
        name: formData.characterName,
        class: formData.characterClass,
        location: formData.characterLocation,
        level: 1,
        created: new Date().toISOString()
    };

    console.log('=== YENİ KARAKTER OLUŞTUR ===');
    console.log(`Adı: ${newCharacterData.name}`);
    console.log(`Sınıfı: ${newCharacterData.class}`);
    console.log(`Başlangıç Bölgesi: ${newCharacterData.location}`);
    console.log('=============================');

    // Send to backend when ready
    /*
    fetch(API_URL + '/create', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCharacterData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(`${newCharacterData.name} başarıyla oluşturuldu!`);
            // Add to characters array or refresh list
        }
    })
    .catch(error => console.error('Error:', error));
    */
}

/**
 * Open Class Selection Screen
 */
function openClassScreen() {
    const classScreen = document.getElementById('classScreen');
    classScreen.classList.add('active');
    console.log('Sınıf Seçme Ekranı açıldı');
}

/**
 * Close Class Selection Screen
 */
function closeClassScreen() {
    const classScreen = document.getElementById('classScreen');
    classScreen.classList.remove('active');
    console.log('Sınıf Seçme Ekranı kapatıldı');
}

/**
 * Open Confirm Destiny Modal
 * @param {string} className - Selected class name
 */
function openConfirmModal(className) {
    console.log('📋 Confirm Destiny Modal açılıyor:', className);
    const modal = document.getElementById('confirmModal');
    const classNameSpan = document.getElementById('selectedClassName');

    classNameSpan.textContent = className.toUpperCase();
    modal.classList.add('active');
}

/**
 * Close Confirm Destiny Modal
 */
function closeConfirmModal() {
    console.log('📋 Confirm Destiny Modal kapatılıyor');
    const modal = document.getElementById('confirmModal');
    modal.classList.remove('active');
}

/**
 * Open Begin Journey Screen
 */
function openBeginScreen() {
    console.log('🚀 Begin Journey Ekranı açılıyor');
    console.log('Karakter:', characterNameInput);
    console.log('Sınıf:', currentCharacterClass);
    console.log('Konum:', currentCharacterLocation);

    const beginScreen = document.getElementById('beginScreen');
    const charNameEl = document.getElementById('beginCharName');
    const charClassEl = document.getElementById('beginCharClass');
    const locationEl = document.getElementById('beginLocation');

    // Set character info
    charNameEl.textContent = characterNameInput.toUpperCase();
    charClassEl.textContent = `THE ${currentCharacterClass.toUpperCase()}`;
    locationEl.textContent = currentCharacterLocation ? currentCharacterLocation.toUpperCase() : 'STORMHAVEN';

    // Activate screen
    beginScreen.classList.add('active');

    showNotification(`${characterNameInput}, ${currentCharacterClass} sınıfını seçtin!`);
}

/**
 * Close Begin Journey Screen
 */
function closeBeginScreen() {
    console.log('🚀 Begin Journey Ekranı kapatılıyor');
    const beginScreen = document.getElementById('beginScreen');
    beginScreen.classList.remove('active');
}

/**
 * Open Stormhaven City Screen
 */
function openStormhavenScreen() {
    console.log('🏰 Stormhaven Şehri açılıyor');
    console.log('Karakter:', characterNameInput);
    console.log('Sınıf:', currentCharacterClass);

    const stormhavenScreen = document.getElementById('stormhavenScreen');
    const charNameEl = document.getElementById('sidebarCharName');
    const charClassEl = document.getElementById('sidebarCharClass');

    // Set character info in sidebar
    charNameEl.textContent = characterNameInput.toUpperCase();
    charClassEl.textContent = currentCharacterClass;

    // Update time
    updateStormhavenTime();

    // Activate screen
    stormhavenScreen.classList.add('active');

    showNotification(`Hoş geldin ${characterNameInput}! Stormhaven'e geri dönüş.`);
}

/**
 * Close Stormhaven Screen
 */
function closeStormhavenScreen() {
    console.log('🏰 Stormhaven Şehri kapatılıyor');
    const stormhavenScreen = document.getElementById('stormhavenScreen');
    stormhavenScreen.classList.remove('active');
}

/**
 * Update Stormhaven Time
 */
function updateStormhavenTime() {
    const timeEl = document.getElementById('stormhavenTime');
    if (timeEl) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        timeEl.textContent = `${hours}:${minutes}`;
    }
}

/**
 * Initialize Stormhaven interactions
 */
function initStormhaven() {
    console.log('⚙️ Stormhaven etkileşimleri başlatılıyor');

    // Interaction cards with specific actions
    const cardBtns = document.querySelectorAll('.card-btn');
    cardBtns.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const card = this.closest('.interaction-card');
            const cardTitle = card.querySelector('.card-title').textContent;
            console.log(`📍 ${cardTitle} seçildi`);

            // Different actions for different cards
            if (cardTitle === 'TAVERN') {
                showNotification('🍺 Taverna\'ya hoş geldiniz! Dinlenin ve dedikoduları dinleyin.');
            } else if (cardTitle === 'MARKET') {
                showNotification('💰 Pazar açılıyor... Alışveriş zamanı!');
            } else if (cardTitle === 'FORGE') {
                showNotification('🔨 Demirci dükkanı... Silahlarınızı güçlendirin!');
            } else if (cardTitle === 'GUILD HALL') {
                showNotification('🏛️ Lonca Salonu... Yeni görevler sizi bekliyor!');
            } else {
                showNotification(`${cardTitle} kısmına giriş yapılıyor...`);
            }
        });
    });

    // Sidebar menu items with actions
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();

            // Remove active from all
            menuItems.forEach(m => m.classList.remove('active'));

            // Add active to clicked
            this.classList.add('active');

            const section = this.dataset.section;
            console.log(`🔀 Bölüm değiştirildi:`, section);

            // Specific actions for each section
            if (section === 'city-gates') {
                showNotification('🏰 Şehir kapılarına gidiliyor...');
            } else if (section === 'tavern') {
                openModal('tavernModal');
            } else if (section === 'world-map') {
                openModal('worldMapModal');
            } else if (section === 'expeditions') {
                openModal('expeditionsModal');
            } else if (section === 'character') {
                openModal('characterPanelModal');
            } else if (section === 'inventory') {
                openModal('inventoryModal');
            } else if (section === 'quests') {
                openModal('questsModal');
            } else {
                showNotification(`${this.textContent} kısmına gidiliyor...`);
            }
        });
    });

    // Expedition logic
    document.querySelectorAll('.exp-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            if (this.classList.contains('loading')) return;

            const loc = this.dataset.loc;
            const btnOriginal = this.textContent;
            this.textContent = '⏳ ...';
            this.classList.add('loading');

            showResult('expeditionResult', '⚔️ Keşif başlatıldı... Geri dönmen bekleniyor.');

            setTimeout(() => {
                this.textContent = btnOriginal;
                this.classList.remove('loading');

                const win = Math.random() > 0.2; // %80 başarı şansı
                if (win) {
                    let goldReward, xpReward;
                    if (loc === 'woods') { goldReward = 30; xpReward = 20; }
                    else if (loc === 'valley') { goldReward = 150; xpReward = 80; }
                    else { goldReward = 600; xpReward = 250; }

                    playerGold += goldReward;
                    playerXP += xpReward;
                    showResult('expeditionResult', `✅ Başarılı! +${goldReward} Gold ve +${xpReward} XP kazandın!`);

                    checkLevelUp();
                    updateGoldDisplay();
                    updateStats();
                } else {
                    showResult('expeditionResult', '❌ Keşif başarısız oldu... Büyük bir tehlikeyle karşılaştın.');
                }
            }, 3000);
        });
    });

    function checkLevelUp() {
        if (playerXP >= 100) {
            playerXP -= 100;
            playerLevel++;
            playerAttack += 10;
            playerHP = 100;
            playerMana = 100;
            showNotification(`🎊 TEBRİKLER! LEVEL ${playerLevel} OLDUN!`);
            updateStats();
            // Update sidebar level text
            const levelText = document.querySelector('.sidebar-profile .profile-title');
            if (levelText) levelText.textContent = `${currentCharacterClass} | Lv. ${playerLevel}`;
        }
    }

    // Stormhaven Logout Button
    const stormhavenLogout = document.getElementById('logoutBtn');
    if (stormhavenLogout) {
        stormhavenLogout.addEventListener('click', function (e) {
            e.preventDefault();
            if (confirm(`${characterNameInput}, oyundan çıkmak istediğinize emin misiniz?`)) {
                showNotification(`Güle güle ${characterNameInput}!`);
                setTimeout(() => { location.reload(); }, 1000);
            }
        });
    }

    // Battle Test Button
    const battleBtn = document.getElementById('testBattleBtn');
    if (battleBtn) {
        battleBtn.addEventListener('click', function (e) {
            e.preventDefault();
            showNotification('⚔️ Savaş alanına geçiş yapılıyor...');
            const transition = document.querySelector('.page-transition');
            if (transition) transition.classList.add('active');
            setTimeout(() => { window.location.href = 'combat.html'; }, 500);
        });
    }

    // ===== LOCATION CARDS - Open Modals =====
    const locationCards = document.querySelectorAll('.interaction-card[data-location]');
    locationCards.forEach(card => {
        card.addEventListener('click', function () {
            const location = this.dataset.location;
            openModal(location + 'Modal');
        });
    });

    // ===== MODAL SYSTEM =====
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            console.log('📍 Modal açıldı:', modalId);
        }
    }

    function closeAllModals() {
        document.querySelectorAll('.location-modal').forEach(m => m.classList.remove('active'));
    }

    // Close buttons
    document.querySelectorAll('.location-close-btn').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    // Close on overlay click
    document.querySelectorAll('.location-modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', closeAllModals);
    });

    // ESC to close
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeAllModals();
    });

    // ===== TAVERN INTERACTIONS =====
    document.getElementById('tavernRest')?.addEventListener('click', function () {
        if (playerGold >= 10) {
            playerGold -= 10;
            playerHP = 100;
            playerMana = 100;
            showResult('tavernResult', '🛏️ Tamamen dinlendin! HP/Mana doldu. (-10 Gold)');
            updateGoldDisplay();
            updateStats();
        } else {
            showResult('tavernResult', '❌ Yeterli altının yok!');
        }
    });

    document.getElementById('tavernDrink')?.addEventListener('click', function () {
        if (playerGold >= 5) {
            playerGold -= 5;
            showResult('tavernResult', '🍺 Şerefe! Biranın tadı harikaydı! (-5 Gold)');
            updateGoldDisplay();
        } else {
            showResult('tavernResult', '❌ Yeterli altının yok!');
        }
    });

    document.getElementById('tavernRumor')?.addEventListener('click', function () {
        const rumors = [
            '🐲 "Ejderha İni\'nde büyük bir hazine varmış..."',
            '👻 "Geceleri şehir surlarının dışında hayaletler görülüyormuş."',
            '⚔️ "Lonca\'nın yeni bir görev duyurduğunu duydun mu?"',
            '💎 "Demirci Thorin\'in efsanevi bir kılıç yaptığı söyleniyor."',
            '🏰 "Kral yakında büyük bir ordu toplamayı planlıyormuş."'
        ];
        const rumor = rumors[Math.floor(Math.random() * rumors.length)];
        showResult('tavernResult', rumor);
    });

    document.getElementById('tavernGamble')?.addEventListener('click', function () {
        if (playerGold >= 20) {
            playerGold -= 20;
            const win = Math.random() > 0.5;
            if (win) {
                const winAmount = Math.floor(Math.random() * 50) + 20;
                playerGold += winAmount;
                showResult('tavernResult', `🎲 Kazandın! +${winAmount} Gold!`);
            } else {
                showResult('tavernResult', '🎲 Kaybettin! Şansını bir dahaki sefere dene.');
            }
            updateGoldDisplay();
        } else {
            showResult('tavernResult', '❌ Yeterli altının yok!');
        }
    });

    // ===== MARKET INTERACTIONS =====
    // Tab switching
    const marketTabs = document.querySelectorAll('.market-tab');
    marketTabs.forEach(tab => {
        tab.addEventListener('click', function () {
            marketTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const tabName = this.dataset.tab;
            updateMarketItems(tabName);
        });
    });

    function updateMarketItems(tab) {
        const container = document.getElementById('marketItems');
        if (!container) return;

        if (tab === 'buy') {
            container.innerHTML = `
                <div class="market-item">
                    <span class="item-icon">⚔️</span>
                    <span class="item-name">Demir Kılıç</span>
                    <span class="item-stats">+15 Hasar</span>
                    <span class="item-price">100 Gold</span>
                    <button class="buy-btn" data-price="100" data-name="Demir Kılıç">AL</button>
                </div>
                <div class="market-item">
                    <span class="item-icon">🛡️</span>
                    <span class="item-name">Çelik Kalkan</span>
                    <span class="item-stats">+20 Savunma</span>
                    <span class="item-price">150 Gold</span>
                    <button class="buy-btn" data-price="150" data-name="Çelik Kalkan">AL</button>
                </div>
                <div class="market-item">
                    <span class="item-icon">🧪</span>
                    <span class="item-name">Sağlık İksiri</span>
                    <span class="item-stats">+50 HP</span>
                    <span class="item-price">25 Gold</span>
                    <button class="buy-btn" data-price="25" data-name="Sağlık İksiri">AL</button>
                </div>
            `;
            // Re-bind buy buttons
            container.querySelectorAll('.buy-btn').forEach(btn => {
                btn.addEventListener('click', handleBuy);
            });
        } else {
            if (playerInventory.length === 0) {
                container.innerHTML = '<p class="no-items">Satacak bir şeyin yok!</p>';
            } else {
                container.innerHTML = playerInventory.map((item, idx) => `
                    <div class="market-item">
                        <span class="item-icon">📦</span>
                        <span class="item-name">${item}</span>
                        <span class="item-price">15 Gold</span>
                        <button class="sell-btn" data-index="${idx}" data-price="15">SAT</button>
                    </div>
                `).join('');
                // Bind sell buttons
                container.querySelectorAll('.sell-btn').forEach(btn => {
                    btn.addEventListener('click', handleSell);
                });
            }
        }
    }

    function handleBuy() {
        const price = parseInt(this.dataset.price);
        const name = this.dataset.name;
        if (playerGold >= price) {
            playerGold -= price;
            playerInventory.push(name);
            showNotification(`✅ ${name} satın alındı!`);
            updateGoldDisplay();
            updateInventoryDisplay();
        } else {
            showNotification('❌ Yeterli altının yok!');
        }
    }

    function handleSell() {
        const idx = parseInt(this.dataset.index);
        const price = parseInt(this.dataset.price);
        const name = playerInventory[idx];
        playerGold += price;
        playerInventory.splice(idx, 1);
        showNotification(`💵 ${name} satıldı! (+${price} Gold)`);
        updateGoldDisplay();
        updateInventoryDisplay();
        updateMarketItems('sell');
    }

    // Initial item load
    updateMarketItems('buy');

    // ===== FORGE INTERACTIONS =====
    document.getElementById('forgeUpgrade')?.addEventListener('click', function () {
        if (playerGold >= 50) {
            playerGold -= 50;
            playerAttack += 5;
            showResult('forgeResult', '⬆️ Silahın +5 hasar kazandı!');
            updateGoldDisplay();
        } else {
            showResult('forgeResult', '❌ Yeterli altının yok!');
        }
    });

    document.getElementById('forgeRepair')?.addEventListener('click', function () {
        if (playerGold >= 30) {
            playerGold -= 30;
            showResult('forgeResult', '🔧 Ekipmanların onarıldı!');
            updateGoldDisplay();
        } else {
            showResult('forgeResult', '❌ Yeterli altının yok!');
        }
    });

    document.getElementById('forgeCraft')?.addEventListener('click', function () {
        if (playerGold >= 200) {
            playerGold -= 200;
            playerInventory.push('✨ Efsanevi Kılıç');
            showResult('forgeResult', '✨ Yeni bir efsanevi silah oluşturuldu!');
            updateGoldDisplay();
            updateInventoryDisplay();
        } else {
            showResult('forgeResult', '❌ Yeterli altının yok!');
        }
    });

    document.getElementById('forgeEnchant')?.addEventListener('click', function () {
        if (playerGold >= 100) {
            playerGold -= 100;
            showResult('forgeResult', '🔮 Silahına büyü eklendi! +10 Büyü Hasarı');
            updateGoldDisplay();
        } else {
            showResult('forgeResult', '❌ Yeterli altının yok!');
        }
    });

    // ===== QUEST INTERACTIONS =====
    document.querySelectorAll('.quest-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            if (this.classList.contains('accepted')) return;

            const questId = this.dataset.quest;
            const questItem = this.closest('.quest-item');
            const questName = questItem.querySelector('h4').textContent;

            this.textContent = 'KABUL EDİLDİ';
            this.classList.add('accepted');

            playerQuests.push({ id: questId, name: questName });
            showResult('guildResult', `📜 "${questName}" görevi kabul edildi!`);
            updateQuestsDisplay();
        });
    });

    // ===== HELPER FUNCTIONS =====
    function showResult(elementId, message) {
        const el = document.getElementById(elementId);
        if (el) {
            el.textContent = message;
            el.classList.add('show');
            setTimeout(() => el.classList.remove('show'), 3000);
        }
    }

    function updateGoldDisplay() {
        const goldEl = document.getElementById('playerGold');
        if (goldEl) goldEl.textContent = playerGold;
        const charGold = document.getElementById('charGold');
        if (charGold) charGold.textContent = playerGold;
    }

    function updateInventoryDisplay() {
        const grid = document.querySelector('.inventory-grid');
        if (!grid) return;
        grid.innerHTML = '';
        for (let i = 0; i < 12; i++) {
            const slot = document.createElement('div');
            slot.className = 'inv-slot' + (playerInventory[i] ? ' filled' : '');
            if (playerInventory[i]) {
                const item = playerInventory[i];
                const icon = item.includes('İksir') ? '🧪' : (item.includes('Kalkan') ? '🛡️' : '⚔️');
                slot.textContent = icon;
                slot.title = item;
            }
            grid.appendChild(slot);
        }
    }

    function updateQuestsDisplay() {
        const container = document.getElementById('activeQuests');
        if (!container) return;
        if (playerQuests.length === 0) {
            container.innerHTML = '<p class="no-quests">Henüz aktif görevin yok.</p>';
        } else {
            container.innerHTML = playerQuests.map(q =>
                `<div class="quest-item"><div class="quest-info"><h4>${q.name}</h4><p>Devam ediyor...</p></div></div>`
            ).join('');
        }
    }

    function updateStats() {
        // Update Sidebar Bars
        const hpFill = document.querySelector('.hp-bar .bar-fill');
        const hpText = document.querySelector('.hp-bar .bar-text');
        if (hpFill && hpText) {
            hpFill.style.width = playerHP + '%';
            hpText.textContent = `${playerHP} / 100`;
        }

        const manaFill = document.querySelector('.mana-bar .bar-fill');
        const manaText = document.querySelector('.mana-bar .bar-text');
        if (manaFill && manaText) {
            manaFill.style.width = playerMana + '%';
            manaText.textContent = `${playerMana} / 100`;
        }

        const xpFill = document.querySelector('.xp-bar .bar-fill');
        const xpText = document.querySelector('.xp-bar .bar-text');
        if (xpFill && xpText) {
            xpFill.style.width = playerXP + '%';
            xpText.textContent = `${playerXP} / 100`;
        }

        // Update Character Panel
        const charHP = document.getElementById('charHP');
        if (charHP) charHP.textContent = `${playerHP}/100`;
        const charMana = document.getElementById('charMana');
        if (charMana) charMana.textContent = `${playerMana}/100`;
    }

    // Initial displays
    updateStats();
    updateGoldDisplay();
    updateInventoryDisplay();
    updateQuestsDisplay();

    // Update time every minute
    setInterval(updateStormhavenTime, 60000);
}

// ===== PLAYER DATA =====
let playerGold = 500;
let playerHP = 100;
let playerMana = 75;
let playerXP = 15;
let playerLevel = 1;
let playerAttack = 25;
let playerInventory = ['⚔️ Bronz Kılıç', '🛡️ Tahta Kalkan', '🧪 Sağlık İksiri'];
let playerQuests = [];

/**
 * Accept the selected class and finalize character
 */
async function acceptFate() {
    console.log('✅ KADER KABUL EDİLDİ! Sınıf:', currentCharacterClass);
    closeConfirmModal();

    showNotification(`${characterNameInput}, ${currentCharacterClass} sınıfıyla karakter oluşturuldu!`);

    // Send complete character to backend (with timeout fallback)
    try {
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), 5000)
        );
        await Promise.race([
            sendCompleteCharacterToBackend({
                name: characterNameInput,
                class: currentCharacterClass,
                location: currentCharacterLocation
            }),
            timeoutPromise
        ]);
    } catch (error) {
        console.warn('Backend isteği timeout veya hatalı, devam ediliyor:', error.message);
    }

    // Close modal and open Begin Journey screen
    setTimeout(() => {
        closeConfirmModal();
        openBeginScreen();
    }, 500);
}

/**
 * Select a class and finalize character creation
 * @param {string} selectedClass - The selected class name
 */
async function selectClass(selectedClass) {
    currentCharacterClass = selectedClass;

    console.log('=== SINIF SEÇİLDİ ===');
    console.log(`İsim: ${characterNameInput}`);
    console.log(`Sınıf: ${currentCharacterClass}`);
    console.log(`Tarih: ${new Date().toLocaleString('tr-TR')}`);
    console.log('====================');

    showNotification(`${currentCharacterClass} sınıfıyla karakter oluşturuluyor...`);

    // Send class selection to backend (with timeout fallback)
    try {
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), 5000)
        );
        await Promise.race([sendClassSelectionToBackend(characterNameInput, currentCharacterClass), timeoutPromise]);
    } catch (error) {
        console.warn('Backend isteği timeout veya hatalı, devam ediliyor:', error.message);
    }

    // Open Confirm Destiny Modal instead of direct transition
    setTimeout(() => {
        openConfirmModal(currentCharacterClass);
    }, 500);
}

document.addEventListener('DOMContentLoaded', function () {
    const playButtons = document.querySelectorAll('.play-btn');
    const logoutBtn = document.getElementById('headerLogoutBtn');
    const newCharacterBtn = document.querySelector('.new-character-btn');
    const characterCards = document.querySelectorAll('.character-card');
    const characterModal = document.getElementById('characterModal');
    const modalClose = document.querySelector('.modal-close');
    const cancelBtn = document.getElementById('cancelBtn');
    const characterForm = document.getElementById('characterForm');

    // Naming Screen Elements
    const namingScreen = document.getElementById('namingScreen');
    const namingBackBtn = document.querySelector('.naming-back-btn');
    const namingExitBtn = document.querySelector('.naming-exit-btn');
    const characterNameInputElement = document.getElementById('characterNameInput');
    const namingForm = document.getElementById('namingForm');

    // Class Selection Elements
    const classScreen = document.getElementById('classScreen');
    const classBackBtn = document.querySelector('.class-back-btn');
    const classExitBtn = document.querySelector('.class-exit-btn');
    const classSelectBtns = document.querySelectorAll('.class-select-btn');
    const classCards = document.querySelectorAll('.class-card');

    // Play Button Functionality
    playButtons.forEach((button, index) => {
        button.addEventListener('click', function (e) {
            e.preventDefault();
            const card = this.closest('.character-card');
            const characterName = card.querySelector('.character-name').textContent;
            const characterClassElement = card.querySelector('.character-class span:last-child');
            const characterClass = characterClassElement ? characterClassElement.textContent : 'Unknown';
            const characterId = index + 1; // Character ID based on index

            // Add fade effect to grid and selected class to card
            const grid = document.querySelector('.characters-grid');
            grid.classList.add('fade-out');

            // Add selected class for flex-grow animation
            characterCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            // Call selectCharacter function
            selectCharacter(characterId);

            // UI feedback
            showNotification(`${characterName} (${characterClass}) yükleniyor...`);

            // Loading animation
            this.textContent = '⏳ Yükleniyor...';
            setTimeout(() => {
                this.textContent = '▶ Play';
            }, 2000);
        });
    });

    // Logout Button Functionality
    logoutBtn.addEventListener('click', function () {
        if (confirm('Çıkmak istediğinize emin misiniz?')) {
            showNotification('Çıkış yapılıyor...');
            console.log('Çıkış talebi gönderildi');
            setTimeout(() => {
                location.reload();
            }, 1000);
        }
    });

    // New Character Button Functionality
    newCharacterBtn.addEventListener('click', function () {
        openNamingScreen();
    });

    // Naming Screen Functions
    function openNamingScreen() {
        const grid = document.querySelector('.characters-grid');
        grid.classList.add('fade-out');

        namingScreen.classList.add('active');
        characterNameInputElement.focus();
        console.log('Karakter İsimlendirme Ekranı açıldı');
    }

    function closeNamingScreen() {
        const grid = document.querySelector('.characters-grid');
        grid.classList.remove('fade-out');
        grid.classList.add('fade-in');

        namingScreen.classList.remove('active');
        characterNameInputElement.value = '';

        console.log('Karakter İsimlendirme Ekranı kapatıldı');
    }

    function backToCharacterCreation() {
        closeNamingScreen();
        // Optional: Open character creation modal here
    }

    // Naming Screen Event Listeners
    namingBackBtn.addEventListener('click', backToCharacterCreation);

    namingExitBtn.addEventListener('click', closeNamingScreen);

    namingForm.addEventListener('submit', function (e) {
        console.log('🔴 Form submit tetiklendi!');
        e.preventDefault();
        const enteredName = characterNameInputElement.value.trim();
        console.log('📝 Girilen isim:', enteredName);

        if (enteredName.length > 0) {
            console.log('✅ İsim geçerli, saveCharacterName çağrılıyor...');
            saveCharacterName(enteredName);
        } else {
            console.log('❌ İsim boş!');
            showNotification('Lütfen bir isim girin!');
        }
    });

    characterNameInputElement.addEventListener('keydown', function (e) {
        console.log('⌨️ Keydown:', e.key);
        if (e.key === 'Enter') {
            console.log('🔑 ENTER tuşu basıldı!');
            namingForm.dispatchEvent(new Event('submit'));
        }
    });

    // Close naming screen when clicking outside
    namingScreen.addEventListener('click', function (e) {
        if (e.target === namingScreen) {
            closeNamingScreen();
        }
    });

    // Class Selection Event Listeners
    classBackBtn.addEventListener('click', function () {
        transitionToPage(() => {
            closeClassScreen();
            openNamingScreen();
        });
    });

    classExitBtn.addEventListener('click', function () {
        transitionToPage(() => {
            closeClassScreen();
        });
    });

    classSelectBtns.forEach((btn, index) => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const selectedCard = this.closest('.class-card');
            const className = selectedCard.querySelector('.class-card-title').textContent;
            selectClass(className);
        });
    });

    // Confirm Modal Event Listeners
    const returnBtn = document.getElementById('returnBtn');
    const acceptBtn = document.getElementById('acceptBtn');

    returnBtn.addEventListener('click', function () {
        console.log('⬅️ RETURN butonuna tıklandı');
        closeConfirmModal();
    });

    acceptBtn.addEventListener('click', function () {
        console.log('✅ ACCEPT FATE butonuna tıklandı');
        acceptFate();
    });

    // Close modal when clicking outside
    const confirmOverlay = document.getElementById('confirmModal');
    confirmOverlay.addEventListener('click', function (e) {
        if (e.target === confirmOverlay) {
            closeConfirmModal();
        }
    });

    // Begin Journey Screen Event Listeners
    const beginJourneyBtn = document.getElementById('beginJourneyBtn');
    const beginChangeBtn = document.querySelector('.begin-change-selection');

    beginJourneyBtn.addEventListener('click', function (e) {
        e.preventDefault();
        console.log('🎮 BEGIN JOURNEY butonuna tıklandı!');
        showNotification(`${characterNameInput} maceraya başlıyor...`);

        // Open Stormhaven
        setTimeout(() => {
            closeBeginScreen();
            openStormhavenScreen();
            initStormhaven();
        }, 1000);
    });

    beginChangeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        console.log('⬅️ SEÇİMİ DEĞİŞTİR');
        closeBeginScreen();
        transitionToPage(() => {
            openClassScreen();
        });
    });

    // Close class screen when clicking outside
    classScreen.addEventListener('click', function (e) {
        if (e.target === classScreen) {
            closeClassScreen();
        }
    });

    // Modal Functions
    function openModal() {
        const grid = document.querySelector('.characters-grid');
        grid.classList.remove('fade-out');
        grid.classList.add('fade-in');

        characterModal.classList.add('active');
        console.log('Karakter oluşturma modalı açıldı');
    }

    function closeModal() {
        const grid = document.querySelector('.characters-grid');
        grid.classList.remove('fade-out');
        grid.classList.add('fade-in');

        characterModal.classList.remove('active');
        characterForm.reset();
        console.log('Karakter oluşturma modalı kapatıldı');
    }

    // Modal Close Button
    modalClose.addEventListener('click', closeModal);

    // Modal Cancel Button
    cancelBtn.addEventListener('click', closeModal);

    // Modal Form Submit
    characterForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = {
            characterName: document.getElementById('characterName').value,
            characterClass: document.getElementById('characterClass').value,
            characterLocation: document.getElementById('characterLocation').value
        };

        if (formData.characterName && formData.characterClass && formData.characterLocation) {
            createNewCharacter(formData);
            showNotification(`${formData.characterName} başarıyla oluşturuldu!`);
            closeModal();
        } else {
            showNotification('Lütfen tüm alanları doldurunuz!');
        }
    });

    // Close modal when clicking outside
    characterModal.addEventListener('click', function (e) {
        if (e.target === characterModal) {
            closeModal();
        }
    });

    // Character Card Hover Effects
    characterCards.forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.animation = 'none';
            setTimeout(() => {
                this.style.animation = '';
            }, 10);
        });
    });

    // Notification System
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(212, 175, 55, 0.9);
            color: #1a1107;
            padding: 15px 25px;
            border-radius: 6px;
            font-family: 'Cinzel', serif;
            font-weight: 600;
            z-index: 1000;
            box-shadow: 0 4px 20px rgba(212, 175, 55, 0.4);
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }

    // Add animation styles for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // Keyboard Navigation
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    });

    console.log('Character Selection Panel yüklendi');
});
