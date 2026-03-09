-- Character Creation Panel Veritabanı Şeması

-- Karakterlerin temel bilgilerini depolayan tablo
CREATE TABLE characters (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(20) UNIQUE NOT NULL COMMENT 'Karakter adı (2-20 karakter)',
    class VARCHAR(20) NOT NULL COMMENT 'Karakter sınıfı: ARCHER, SWORDSMAN, MAGE',
    location VARCHAR(50) NOT NULL COMMENT 'Başlangıç bölgesi: Eldervale, Stormhaven, Aethersys',
    level INT DEFAULT 1 COMMENT 'Karakter seviyesi, başlangıçta 1',
    hp INT DEFAULT 100 COMMENT 'Can puanı',
    mana INT DEFAULT 75 COMMENT 'Mana puanı',
    xp INT DEFAULT 0 COMMENT 'Deneyim puanı',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Oluşturulma tarihi',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Son güncelleme tarihi',
    INDEX idx_name (name),
    INDEX idx_class (class)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Oyuncu karakterleri';

-- İsim seçim geçmişi (opsiyonel - audit trail için)
CREATE TABLE character_name_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    original_input VARCHAR(20) NOT NULL COMMENT 'Oyuncunun girdiği original isim',
    sanitized_name VARCHAR(20) NOT NULL COMMENT 'Sanitize edilmiş isim',
    user_agent TEXT COMMENT 'Tarayıcı bilgisi',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Karakter adı seçim geçmişi';

-- Sınıf seçim geçmişi (opsiyonel - audit trail için)
CREATE TABLE character_class_selection (
    id INT PRIMARY KEY AUTO_INCREMENT,
    character_id INT,
    character_name VARCHAR(20) NOT NULL,
    selected_class VARCHAR(20) NOT NULL COMMENT 'Seçilen sınıf',
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    INDEX idx_character_id (character_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Sınıf seçim geçmişi';

-- Oyun sunucusu ayarları (API konfigurasyonu)
CREATE TABLE api_config (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(50) UNIQUE NOT NULL COMMENT 'Ayar anahtarı',
    setting_value TEXT COMMENT 'Ayar değeri',
    description TEXT COMMENT 'Açıklama',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='API konfigurasyonu';

-- Başlangıç ayarlarını ekle
INSERT INTO api_config (setting_key, setting_value, description) VALUES
('min_name_length', '2', 'Minimum karakter adı uzunluğu'),
('max_name_length', '20', 'Maximum karakter adı uzunluğu'),
('fetch_timeout', '5000', 'Fetch API timeout süresi (millisaniye)'),
('allowed_classes', 'ARCHER,SWORDSMAN,MAGE', 'İzin verilen sınıflar'),
('starting_hp', '100', 'Başlangıç can puanı'),
('starting_mana', '75', 'Başlangıç mana puanı'),
('starting_level', '1', 'Başlangıç seviyesi')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
