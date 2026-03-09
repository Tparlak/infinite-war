<?php
/**
 * Character Creation API - PHP Backend
 * 
 * KURULUM:
 * 1. database-schema.sql'i MySQL'de çalıştırın
 * 2. PDO bağlantı bilgilerini configure() fonksiyonunda ayarlayın
 * 3. index.html dosyasında API_URL'yi güncelle: const API_URL = 'http://localhost/api.php';
 * 4. Bu dosyayı web kök dizinine api.php olarak kopyalayın
 */

// CORS başlıkları - cross-origin isteklere izin ver
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');
header('Content-Type: application/json');

// Preflight isteklerini işle
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Yapılandırma
$config = [
    'db_host' => 'localhost',      // MySQL ana bilgisayar
    'db_user' => 'root',           // MySQL kullanıcısı
    'db_pass' => '',               // MySQL şifresi
    'db_name' => 'game_db',        // Veritabanı adı
    'db_charset' => 'utf8mb4'      // Karakter seti
];

// Global PDO bağlantı
$pdo = null;

/**
 * Veritabanı bağlantısını başlat
 */
function getDBConnection() {
    global $pdo, $config;
    
    if ($pdo === null) {
        try {
            $dsn = "mysql:host={$config['db_host']};dbname={$config['db_name']};charset={$config['db_charset']}";
            $pdo = new PDO($dsn, $config['db_user'], $config['db_pass']);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch (PDOException $e) {
            sendError('Veritabanı bağlantı hatası: ' . $e->getMessage(), 500);
        }
    }
    
    return $pdo;
}

/**
 * İsteği işle
 */
try {
    // JSON girdisini oku
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendError('Geçersiz JSON payload', 400);
    }
    
    $action = $input['action'] ?? null;
    
    // İsteği logla
    error_log('[' . date('Y-m-d H:i:s') . '] Action: ' . $action . ' | IP: ' . $_SERVER['REMOTE_ADDR']);
    
    // Action'a göre işlem yap
    switch ($action) {
        case 'save_character_name':
            handleSaveCharacterName($input);
            break;
        
        case 'save_class_selection':
            handleSaveClassSelection($input);
            break;
        
        case 'create_character':
            handleCreateCharacter($input);
            break;
        
        case 'get_character':
            handleGetCharacter($input);
            break;
        
        case 'update_xp':
            handleUpdateXP($input);
            break;
        
        default:
            sendError('Geçersiz action: ' . $action, 400);
    }
    
} catch (Exception $e) {
    sendError('Sunucu hatası: ' . $e->getMessage(), 500);
}

/**
 * Karakterin adını kaydet
 */
function handleSaveCharacterName($data) {
    // Girdileri doğrula
    $name = $data['name'] ?? null;
    $timestamp = $data['timestamp'] ?? date('Y-m-d H:i:s');
    
    if (!$name) {
        sendError('Karakter adı gerekli', 400);
        return;
    }
    
    // Ad uzunluğunu kontrol et (2-20 karakter)
    $name_length = strlen($name);
    if ($name_length < 2 || $name_length > 20) {
        sendError('Karakter adı 2-20 karakter arasında olmalıdır', 400);
        return;
    }
    
    // Girdiyi temizle (trim ve HTML encode)
    $sanitized_name = htmlspecialchars(trim($name), ENT_QUOTES, 'UTF-8');
    
    try {
        $db = getDBConnection();
        
        // Ad geçmişine kaydet (optional)
        $stmt = $db->prepare("
            INSERT INTO character_name_history (original_input, sanitized_name, user_agent)
            VALUES (?, ?, ?)
        ");
        $stmt->execute([
            $name,
            $sanitized_name,
            $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown'
        ]);
        
        // Adın benzersiz olduğunu kontrol et
        $check_stmt = $db->prepare("SELECT id FROM characters WHERE name = ?");
        $check_stmt->execute([$sanitized_name]);
        if ($check_stmt->rowCount() > 0) {
            sendError('Bu ad zaten kullanılıyor. Lütfen başka bir ad seçin.', 400);
            return;
        }
        
        // Başarılı cevap döndür (karakter henüz oluşturulmadı)
        sendSuccess([
            'message' => "'{$sanitized_name}' adı başarıyla kaydedildi",
            'name' => $sanitized_name,
            'timestamp' => $timestamp
        ]);
        
    } catch (PDOException $e) {
        sendError('Veritabanı hatası: ' . $e->getMessage(), 500);
    }
}

/**
 * Sınıf seçimini kaydet
 */
function handleSaveClassSelection($data) {
    // Girdileri doğrula
    $character_name = $data['name'] ?? null;
    $selected_class = $data['class'] ?? null;
    $timestamp = $data['timestamp'] ?? date('Y-m-d H:i:s');
    
    if (!$character_name || !$selected_class) {
        sendError('Karakter adı ve sınıf gerekli', 400);
        return;
    }
    
    // Sınıfı kontrol et (whitelist validasyonu)
    $allowed_classes = ['ARCHER', 'SWORDSMAN', 'MAGE'];
    $class_upper = strtoupper($selected_class);
    
    if (!in_array($class_upper, $allowed_classes)) {
        sendError('Geçersiz sınıf seçimi. İzin verilen sınıflar: ' . implode(', ', $allowed_classes), 400);
        return;
    }
    
    // Girdiyi temizle
    $sanitized_name = htmlspecialchars(trim($character_name), ENT_QUOTES, 'UTF-8');
    $sanitized_class = htmlspecialchars($class_upper, ENT_QUOTES, 'UTF-8');
    
    try {
        $db = getDBConnection();
        
        // Sınıf seçim geçmişine kaydet
        $stmt = $db->prepare("
            INSERT INTO character_class_selection (character_name, selected_class, user_agent)
            VALUES (?, ?, ?)
        ");
        $stmt->execute([
            $sanitized_name,
            $sanitized_class,
            $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown'
        ]);
        
        sendSuccess([
            'message' => "'{$sanitized_class}' sınıfı '{$sanitized_name}' karakteri için seçildi",
            'name' => $sanitized_name,
            'class' => $sanitized_class,
            'timestamp' => $timestamp
        ]);
        
    } catch (PDOException $e) {
        sendError('Veritabanı hatası: ' . $e->getMessage(), 500);
    }
}

/**
 * Tam karakteri oluştur
 */
function handleCreateCharacter($data) {
    // Girdileri doğrula
    $character_name = $data['name'] ?? null;
    $selected_class = $data['class'] ?? null;
    $location = $data['location'] ?? 'Stormhaven';
    $timestamp = $data['timestamp'] ?? date('Y-m-d H:i:s');
    
    if (!$character_name || !$selected_class) {
        sendError('Karakter adı ve sınıf gerekli', 400);
        return;
    }
    
    // Sınıfı kontrol et
    $allowed_classes = ['ARCHER', 'SWORDSMAN', 'MAGE'];
    $class_upper = strtoupper($selected_class);
    
    if (!in_array($class_upper, $allowed_classes)) {
        sendError('Geçersiz sınıf seçimi', 400);
        return;
    }
    
    // Girdiyi temizle
    $sanitized_name = htmlspecialchars(trim($character_name), ENT_QUOTES, 'UTF-8');
    $sanitized_class = htmlspecialchars($class_upper, ENT_QUOTES, 'UTF-8');
    $sanitized_location = htmlspecialchars(trim($location), ENT_QUOTES, 'UTF-8');
    
    try {
        $db = getDBConnection();
        
        // Adın benzersiz olduğunu kontrol et
        $check_stmt = $db->prepare("SELECT id FROM characters WHERE name = ?");
        $check_stmt->execute([$sanitized_name]);
        
        if ($check_stmt->rowCount() > 0) {
            sendError('Bu ad zaten kullanılıyor', 400);
            return;
        }
        
        // Karakteri oluştur
        $insert_stmt = $db->prepare("
            INSERT INTO characters (name, class, location, level, hp, mana, xp)
            VALUES (?, ?, ?, 1, 100, 75, 0)
        ");
        
        $insert_stmt->execute([
            $sanitized_name,
            $sanitized_class,
            $sanitized_location
        ]);
        
        $character_id = $db->lastInsertId();
        
        sendSuccess([
            'message' => "'{$sanitized_name}' adlı {$sanitized_class} karakteri başarıyla oluşturuldu!",
            'character_id' => intval($character_id),
            'name' => $sanitized_name,
            'class' => $sanitized_class,
            'location' => $sanitized_location,
            'level' => 1,
            'hp' => 100,
            'mana' => 75,
            'xp' => 0,
            'created_at' => $timestamp
        ]);
        
    } catch (PDOException $e) {
        sendError('Veritabanı hatası: ' . $e->getMessage(), 500);
    }
}

/**
 * Karakterin verilerini getir
 */
function handleGetCharacter($data) {
    $character_name = $data['name'] ?? null;
    
    if (!$character_name) {
        sendError('Karakter adı gerekli', 400);
        return;
    }
    
    try {
        $db = getDBConnection();
        
        $stmt = $db->prepare("SELECT id, name, class, location, level, hp, mana, xp FROM characters WHERE name = ?");
        $stmt->execute([$character_name]);
        
        if ($stmt->rowCount() === 0) {
            sendError('Karakter bulunamadı', 404);
            return;
        }
        
        $character = $stmt->fetch(PDO::FETCH_ASSOC);
        
        sendSuccess([
            'message' => 'Karakter verisi başarıyla getirildi',
            'character' => $character
        ]);
        
    } catch (PDOException $e) {
        sendError('Veritabanı hatası: ' . $e->getMessage(), 500);
    }
}

/**
 * Karakterin XP'sini güncelle
 */
function handleUpdateXP($data) {
    $character_name = $data['name'] ?? null;
    $xp_gain = $data['xp_gain'] ?? 0;
    
    if (!$character_name) {
        sendError('Karakter adı gerekli', 400);
        return;
    }
    
    if ($xp_gain <= 0) {
        sendError('XP gain sıfırdan büyük olmalıdır', 400);
        return;
    }
    
    try {
        $db = getDBConnection();
        
        // Karakteri bul ve XP'sini güncelle
        $update_stmt = $db->prepare("UPDATE characters SET xp = xp + ? WHERE name = ?");
        $update_stmt->execute([$xp_gain, $character_name]);
        
        if ($update_stmt->rowCount() === 0) {
            sendError('Karakter bulunamadı', 404);
            return;
        }
        
        // Güncel değerleri getir
        $get_stmt = $db->prepare("SELECT id, name, class, level, hp, mana, xp FROM characters WHERE name = ?");
        $get_stmt->execute([$character_name]);
        $character = $get_stmt->fetch(PDO::FETCH_ASSOC);
        
        sendSuccess([
            'message' => "'{$character_name}' karakterinin XP'si {$xp_gain} artırıldı!",
            'character' => $character,
            'xp_gain' => intval($xp_gain)
        ]);
        
    } catch (PDOException $e) {
        sendError('Veritabanı hatası: ' . $e->getMessage(), 500);
    }
}

/**
 * Başarılı cevap gönder
 */
function sendSuccess($data) {
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $data,
        'timestamp' => date('c')
    ]);
    exit();
}

/**
 * Hata cevabı gönder
 */
function sendError($message, $statusCode = 400) {
    http_response_code($statusCode);
    echo json_encode([
        'success' => false,
        'message' => $message,
        'timestamp' => date('c')
    ]);
    exit();
}
?>
