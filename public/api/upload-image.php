<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

const FIREBASE_PROJECT_ID = 'firm-result-098sv';
const FIRESTORE_DB_ID = 'ai-studio-astrani-5cc325df-f54a-456d-b2e3-c8ebd8ec277f';
const ALLOWED_ADMIN_EMAILS = [
    'cra.djoman@gmail.com',
    'andrenomeni26@gmail.com',
    'kpaulamani@gmail.com',
];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const GOOGLE_CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

function json_error(int $status, string $message): void {
    http_response_code($status);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

function base64url_decode_strict(string $data): string|false {
    $pad = strlen($data) % 4;
    if ($pad > 0) {
        $data .= str_repeat('=', 4 - $pad);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function get_bearer_token(): string {
    $header = '';
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        $header = (string)$_SERVER['HTTP_AUTHORIZATION'];
    } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $header = (string)$_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $headers = getallheaders();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string)$k) === 'authorization') {
                    $header = (string)$v;
                    break;
                }
            }
        }
    }
    if (preg_match('/^Bearer\s+([A-Za-z0-9\-_\.]+)$/', trim($header), $m)) {
        return $m[1];
    }
    return '';
}

function http_get_json(string $url, array $headers = []): ?array {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 8,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_HTTPHEADER => $headers,
        ]);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($body === false || $code !== 200) {
            return null;
        }
        $decoded = json_decode($body, true);
        return is_array($decoded) ? $decoded : null;
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => 'GET',
            'timeout' => 8,
            'header' => implode("\r\n", $headers),
        ],
    ]);
    $body = @file_get_contents($url, false, $ctx);
    if ($body === false) {
        return null;
    }
    $decoded = json_decode($body, true);
    return is_array($decoded) ? $decoded : null;
}

function fetch_google_certs(): ?array {
    $cacheFile = rtrim(sys_get_temp_dir(), '/\\') . '/astrani_fb_certs.json';
    if (is_file($cacheFile) && (time() - filemtime($cacheFile)) < 3600) {
        $cached = json_decode((string)@file_get_contents($cacheFile), true);
        if (is_array($cached) && count($cached) > 0) {
            return $cached;
        }
    }
    $certs = http_get_json(GOOGLE_CERTS_URL);
    if (is_array($certs) && count($certs) > 0) {
        @file_put_contents($cacheFile, json_encode($certs));
        return $certs;
    }
    return null;
}

function verify_firebase_id_token(string $jwt): ?array {
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) {
        return null;
    }
    [$headerB64, $payloadB64, $sigB64] = $parts;
    $headerRaw = base64url_decode_strict($headerB64);
    $payloadRaw = base64url_decode_strict($payloadB64);
    $sigRaw = base64url_decode_strict($sigB64);
    if ($headerRaw === false || $payloadRaw === false || $sigRaw === false) {
        return null;
    }
    $header = json_decode($headerRaw, true);
    $payload = json_decode($payloadRaw, true);
    if (!is_array($header) || !is_array($payload)) {
        return null;
    }
    if (($header['alg'] ?? '') !== 'RS256' || empty($header['kid'])) {
        return null;
    }

    $certs = fetch_google_certs();
    if (!$certs || !isset($certs[$header['kid']])) {
        return null;
    }
    $verified = openssl_verify($headerB64 . '.' . $payloadB64, $sigRaw, $certs[$header['kid']], OPENSSL_ALGO_SHA256);
    if ($verified !== 1) {
        return null;
    }

    $now = time();
    if (($payload['aud'] ?? '') !== FIREBASE_PROJECT_ID) {
        return null;
    }
    if (($payload['iss'] ?? '') !== 'https://securetoken.google.com/' . FIREBASE_PROJECT_ID) {
        return null;
    }
    if (!isset($payload['exp']) || (int)$payload['exp'] <= $now) {
        return null;
    }
    if (!isset($payload['iat']) || (int)$payload['iat'] > $now + 60) {
        return null;
    }
    if (empty($payload['sub']) || !is_string($payload['sub'])) {
        return null;
    }

    return $payload;
}

function is_authorized_admin(array $claims, string $jwt): bool {
    if (($claims['email_verified'] ?? false) !== true) {
        return false;
    }
    $email = strtolower(trim((string)($claims['email'] ?? '')));
    if ($email !== '' && in_array($email, ALLOWED_ADMIN_EMAILS, true)) {
        return true;
    }
    $uid = (string)($claims['sub'] ?? '');
    if (!preg_match('/^[a-zA-Z0-9_\-]{1,128}$/', $uid)) {
        return false;
    }
    $docUrl = sprintf(
        'https://firestore.googleapis.com/v1/projects/%s/databases/%s/documents/admins/%s',
        FIREBASE_PROJECT_ID,
        FIRESTORE_DB_ID,
        rawurlencode($uid)
    );
    $doc = http_get_json($docUrl, ['Authorization: Bearer ' . $jwt]);
    return is_array($doc) && isset($doc['name']);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error(405, 'Méthode non autorisée.');
}

$token = get_bearer_token();
if ($token === '') {
    json_error(401, 'Authentification administrateur requise.');
}

$claims = verify_firebase_id_token($token);
if (!$claims) {
    json_error(401, 'Session expirée ou invalide. Reconnectez-vous au back-office.');
}

if (!is_authorized_admin($claims, $token)) {
    json_error(403, 'Droits administrateur insuffisants pour importer une photo.');
}

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    json_error(400, 'Aucun fichier image reçu.');
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    json_error(400, 'Échec du téléversement du fichier.');
}

$size = (int)($file['size'] ?? 0);
if ($size <= 0 || $size > MAX_UPLOAD_BYTES) {
    json_error(400, 'Image trop volumineuse (maximum 5 Mo).');
}

$tmpPath = (string)($file['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
    json_error(400, 'Fichier temporaire invalide.');
}

$imageInfo = @getimagesize($tmpPath);
if ($imageInfo === false || empty($imageInfo[2])) {
    json_error(400, 'Format d’image invalide (JPEG, PNG ou WebP uniquement).');
}

$extMap = [
    IMAGETYPE_JPEG => 'jpg',
    IMAGETYPE_PNG => 'png',
    IMAGETYPE_WEBP => 'webp',
];
if (!isset($extMap[$imageInfo[2]])) {
    json_error(400, 'Seules les images JPEG, PNG et WebP sont acceptées.');
}

$ext = $extMap[$imageInfo[2]];
$uploadDir = dirname(__DIR__) . '/uploads';
if (!is_dir($uploadDir)) {
    if (!@mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
        json_error(500, 'Impossible de créer le dossier de stockage des photos.');
    }
}

// Protect uploads directory against script execution & directory listing
$htaccessPath = $uploadDir . '/.htaccess';
if (!is_file($htaccessPath)) {
    $guard = "Options -Indexes -ExecCGI\n"
        . "<IfModule mod_php.c>\n    php_flag engine off\n</IfModule>\n"
        . "<FilesMatch \"\\.(php|php\d+|phtml|phar|pl|py|cgi|sh)$\">\n    Require all denied\n</FilesMatch>\n";
    @file_put_contents($htaccessPath, $guard);
}

$filename = 'astrani-' . bin2hex(random_bytes(8)) . '.' . $ext;
$destPath = $uploadDir . '/' . $filename;

if (!@move_uploaded_file($tmpPath, $destPath)) {
    json_error(500, 'Impossible d’enregistrer la photo sur le serveur.');
}
@chmod($destPath, 0644);

echo json_encode([
    'url' => '/uploads/' . $filename,
    'filename' => $filename,
], JSON_UNESCAPED_UNICODE);
