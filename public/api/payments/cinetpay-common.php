<?php
declare(strict_types=1);

// Prevent direct HTTP execution of this shared helper
if (basename((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === basename(__FILE__)) {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Forbidden']);
    exit;
}

const CINETPAY_LIVE_BASE = 'https://api.cinetpay.co';
const CINETPAY_SANDBOX_BASE = 'https://api.cinetpay.net';
const ASTRANI_FX_XOF = 655.957;
const ASTRANI_FIREBASE_PROJECT_ID = 'firm-result-098sv';
const ASTRANI_FIRESTORE_DB_ID = 'ai-studio-astrani-5cc325df-f54a-456d-b2e3-c8ebd8ec277f';

function astrani_firestore_rest_base(): string {
    return sprintf(
        'https://firestore.googleapis.com/v1/projects/%s/databases/%s/documents',
        rawurlencode(ASTRANI_FIREBASE_PROJECT_ID),
        rawurlencode(ASTRANI_FIRESTORE_DB_ID)
    );
}

function astrani_json_response(int $status, array $payload): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function astrani_read_raw_body(int $maxBytes = 262144): string {
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false) {
        return '';
    }
    if (strlen($raw) > $maxBytes) {
        astrani_json_response(413, ['error' => 'Requête trop volumineuse.']);
    }
    return $raw;
}

function astrani_read_json_body(int $maxBytes = 262144): array {
    $raw = astrani_read_raw_body($maxBytes);
    if ($raw === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        astrani_json_response(400, ['error' => 'JSON invalide.']);
    }
    return $decoded;
}

function astrani_load_file_secrets(): array {
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }
    $cached = [];
    $candidates = [];
    $docRoot = rtrim((string)($_SERVER['DOCUMENT_ROOT'] ?? ''), '/\\');
    if ($docRoot !== '') {
        $candidates[] = dirname($docRoot) . '/astrani-secrets.php';
    }
    $candidates[] = dirname(__DIR__) . '/config.local.php';
    $candidates[] = __DIR__ . '/config.local.php';

    foreach ($candidates as $path) {
        if (is_file($path) && is_readable($path)) {
            $loaded = include $path;
            if (is_array($loaded)) {
                $cached = array_merge($cached, $loaded);
                break;
            }
        }
    }
    return $cached;
}

function astrani_get_secret(string $name): string {
    $val = getenv($name);
    if (is_string($val) && trim($val) !== '') {
        return trim($val);
    }
    if (isset($_ENV[$name]) && is_string($_ENV[$name]) && trim($_ENV[$name]) !== '') {
        return trim($_ENV[$name]);
    }
    if (isset($_SERVER[$name]) && is_string($_SERVER[$name]) && trim($_SERVER[$name]) !== '') {
        return trim($_SERVER[$name]);
    }
    $secrets = astrani_load_file_secrets();
    if (isset($secrets[$name]) && is_string($secrets[$name]) && trim($secrets[$name]) !== '') {
        return trim($secrets[$name]);
    }
    return '';
}

function astrani_get_cinetpay_config(): array {
    $apiKey = astrani_get_secret('CINETPAY_API_KEY');
    $apiPassword = astrani_get_secret('CINETPAY_API_PASSWORD');
    $webhookSecret = astrani_get_secret('CINETPAY_WEBHOOK_SECRET');
    if ($webhookSecret === '') {
        $webhookSecret = astrani_get_secret('CINETPAY_SECRET_KEY');
    }
    $explicitMode = strtolower(astrani_get_secret('CINETPAY_MODE'));
    $isConfigured = $apiKey !== '' && $apiPassword !== '';

    if ($explicitMode === 'live') {
        $isLive = true;
    } elseif ($explicitMode === 'test' || $explicitMode === 'sandbox') {
        $isLive = false;
    } else {
        $isLive = str_starts_with($apiKey, 'sk_live_');
    }

    $baseUrl = $isLive ? CINETPAY_LIVE_BASE : CINETPAY_SANDBOX_BASE;
    $mode = !$isConfigured ? 'unconfigured' : ($isLive ? 'live' : 'test');

    return [
        'apiKey' => $apiKey,
        'apiPassword' => $apiPassword,
        'webhookSecret' => $webhookSecret,
        'baseUrl' => $baseUrl,
        'mode' => $mode,
        'configured' => $isConfigured,
    ];
}

function astrani_sanitize_text(mixed $val, int $maxLen): string {
    if (!is_string($val)) {
        return '';
    }
    $clean = preg_replace('/[\r\n\t]+/', ' ', $val) ?? '';
    return mb_substr(trim($clean), 0, $maxLen);
}

function astrani_sanitize_cinetpay_description(string $val): string {
    $clean = preg_replace('/[#\/\$_&]/', ' ', $val) ?? '';
    $clean = preg_replace('/\s+/', ' ', $clean) ?? '';
    $clean = mb_substr(trim($clean), 0, 120);
    return $clean !== '' ? $clean : 'Commande ASTRANI';
}

function astrani_sanitize_cinetpay_error(mixed $raw): string {
    if (!is_string($raw)) {
        return '';
    }
    $cfg = astrani_get_cinetpay_config();
    $text = trim((string)(preg_replace('/[\r\n]+/', ' ', $raw) ?? ''));
    foreach ([$cfg['apiKey'], $cfg['apiPassword'], $cfg['webhookSecret']] as $secret) {
        if ($secret !== '' && strlen($secret) >= 4) {
            $text = str_replace($secret, '[REDACTED]', $text);
        }
    }
    return mb_substr($text, 0, 220);
}

function astrani_is_valid_email(string $email): bool {
    return strlen($email) >= 5 && strlen($email) <= 160 && (bool)filter_var($email, FILTER_VALIDATE_EMAIL);
}

function astrani_is_valid_order_ref(string $ref): bool {
    return (bool)preg_match('/^[A-Za-z0-9_-]{4,60}$/', $ref);
}

function astrani_is_allowed_cinetpay_url(mixed $rawUrl): bool {
    if (!is_string($rawUrl) || $rawUrl === '') {
        return false;
    }
    $parts = parse_url($rawUrl);
    if (!is_array($parts)) {
        return false;
    }
    $scheme = strtolower((string)($parts['scheme'] ?? ''));
    $host = strtolower((string)($parts['host'] ?? ''));
    if ($scheme !== 'https' || $host === '') {
        return false;
    }
    return $host === 'checkout.cinetpay.com'
        || str_ends_with($host, '.cinetpay.com')
        || str_ends_with($host, '.cinetpay.co')
        || str_ends_with($host, '.cinetpay.net');
}

function astrani_resolve_base_url(): string {
    $configured = astrani_get_secret('APP_URL');
    if ($configured !== '' && $configured !== 'MY_APP_URL') {
        $parts = parse_url($configured);
        if (is_array($parts) && in_array(strtolower((string)($parts['scheme'] ?? '')), ['https', 'http'], true) && !empty($parts['host'])) {
            $port = isset($parts['port']) ? ':' . (int)$parts['port'] : '';
            return strtolower((string)$parts['scheme']) . '://' . $parts['host'] . $port;
        }
    }
    $rawHost = (string)($_SERVER['HTTP_X_FORWARDED_HOST'] ?? $_SERVER['HTTP_HOST'] ?? 'www.group-astrani.com');
    $rawHost = trim(explode(',', $rawHost)[0]);
    $safeHost = preg_match('/^[a-zA-Z0-9.:-]+$/', $rawHost) ? $rawHost : 'www.group-astrani.com';

    $forwardedProto = strtolower(trim(explode(',', (string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''))[0]));
    $isHttps = $forwardedProto === 'https'
        || (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off');
    $scheme = $isHttps ? 'https' : 'http';
    return $scheme . '://' . $safeHost;
}

function astrani_normalize_cinetpay_phone(string $raw, string $countryCode): ?string {
    $dialCodes = [
        'CI' => '+225', 'SN' => '+221', 'BF' => '+226', 'ML' => '+223', 'TG' => '+228',
        'BJ' => '+229', 'NE' => '+227', 'GW' => '+245', 'CM' => '+237', 'GA' => '+241',
        'CG' => '+242', 'CD' => '+243', 'GN' => '+224', 'FR' => '+33',  'BE' => '+32',
        'CH' => '+41',  'GB' => '+44',  'US' => '+1',   'CA' => '+1',   'DE' => '+49',
        'ES' => '+34',  'IT' => '+39',  'NL' => '+31',  'MA' => '+212', 'TN' => '+216',
    ];
    $cleaned = trim((string)(preg_replace('/[\s().-]+/', '', $raw) ?? ''));
    if ($cleaned === '') {
        return null;
    }
    if (str_starts_with($cleaned, '00')) {
        $cleaned = '+' . substr($cleaned, 2);
    }
    if (!str_starts_with($cleaned, '+')) {
        $dial = $dialCodes[$countryCode] ?? '';
        $digitsOnly = preg_replace('/\D/', '', $cleaned) ?? '';
        if ($dial === '' || $digitsOnly === '') {
            return null;
        }
        if ($countryCode === 'CI' && strlen($digitsOnly) === 10) {
            $cleaned = $dial . $digitsOnly;
        } elseif (str_starts_with($digitsOnly, substr($dial, 1))) {
            $cleaned = '+' . $digitsOnly;
        } else {
            $cleaned = $dial . ltrim($digitsOnly, '0');
        }
    }
    $digits = preg_replace('/\D/', '', $cleaned) ?? '';
    if (!preg_match('/^\d{8,15}$/', $digits)) {
        return null;
    }
    return '+' . $digits;
}

function astrani_http_request(string $method, string $url, array $headers = [], ?string $body = null, int $timeout = 15): array {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $opts = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 6,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_SSL_VERIFYPEER => true,
        ];
        if ($body !== null) {
            $opts[CURLOPT_POSTFIELDS] = $body;
        }
        curl_setopt_array($ch, $opts);
        $respBody = curl_exec($ch);
        $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($respBody === false) {
            return ['ok' => false, 'status' => 0, 'body' => '', 'json' => [], 'error' => $err];
        }
        $decoded = json_decode($respBody, true);
        return [
            'ok' => $status >= 200 && $status < 300,
            'status' => $status,
            'body' => $respBody,
            'json' => is_array($decoded) ? $decoded : [],
            'error' => '',
        ];
    }

    $httpOpts = [
        'method' => $method,
        'timeout' => $timeout,
        'ignore_errors' => true,
        'header' => implode("\r\n", $headers),
    ];
    if ($body !== null) {
        $httpOpts['content'] = $body;
    }
    $ctx = stream_context_create(['http' => $httpOpts]);
    $respBody = @file_get_contents($url, false, $ctx);
    $status = 0;
    if (isset($http_response_header) && is_array($http_response_header)) {
        foreach ($http_response_header as $h) {
            if (preg_match('/^HTTP\/\S+\s+(\d{3})/', $h, $m)) {
                $status = (int)$m[1];
            }
        }
    }
    if ($respBody === false) {
        return ['ok' => false, 'status' => $status, 'body' => '', 'json' => [], 'error' => 'network_error'];
    }
    $decoded = json_decode($respBody, true);
    return [
        'ok' => $status >= 200 && $status < 300,
        'status' => $status,
        'body' => $respBody,
        'json' => is_array($decoded) ? $decoded : [],
        'error' => '',
    ];
}

function astrani_fs_number(mixed $field): ?float {
    if (!is_array($field)) {
        return null;
    }
    if (isset($field['doubleValue']) && is_numeric($field['doubleValue'])) {
        return (float)$field['doubleValue'];
    }
    if (isset($field['integerValue']) && is_numeric($field['integerValue'])) {
        return (float)$field['integerValue'];
    }
    return null;
}

function astrani_fs_string(mixed $field): ?string {
    if (!is_array($field) || !isset($field['stringValue']) || !is_string($field['stringValue'])) {
        return null;
    }
    return $field['stringValue'];
}

function astrani_fs_bool(mixed $field): ?bool {
    if (!is_array($field) || !isset($field['booleanValue']) || !is_bool($field['booleanValue'])) {
        return null;
    }
    return $field['booleanValue'];
}

function astrani_fetch_authoritative_price_eur(string $productId): ?float {
    if (!preg_match('/^[a-zA-Z0-9_-]{1,128}$/', $productId)) {
        return null;
    }
    $url = astrani_firestore_rest_base() . '/products/' . rawurlencode($productId);
    $res = astrani_http_request('GET', $url, ['Accept: application/json'], null, 4);
    if (!$res['ok']) {
        return null;
    }
    $fields = $res['json']['fields'] ?? null;
    if (!is_array($fields)) {
        return null;
    }
    $price = astrani_fs_number($fields['priceEur'] ?? null);
    $sale = astrani_fs_number($fields['salePriceEur'] ?? null);
    if ($price === null || $price <= 0) {
        return null;
    }
    if ($sale !== null && $sale > 0 && $sale < $price) {
        return round($sale, 2);
    }
    return round($price, 2);
}

function astrani_fetch_authoritative_promo_discount(string $rawCode, float $subtotalEur): ?float {
    $code = strtoupper(trim((string)(preg_replace('/[^A-Za-z0-9_-]/', '', $rawCode) ?? '')));
    if (strlen($code) < 2 || strlen($code) > 40) {
        return null;
    }
    $url = astrani_firestore_rest_base() . '/promoCodes/' . rawurlencode($code);
    $res = astrani_http_request('GET', $url, ['Accept: application/json'], null, 4);
    if (!$res['ok']) {
        return null;
    }
    $fields = $res['json']['fields'] ?? null;
    if (!is_array($fields)) {
        return null;
    }
    if (astrani_fs_bool($fields['isActive'] ?? null) !== true) {
        return 0.0;
    }
    $expiry = astrani_fs_string($fields['expiryDate'] ?? null);
    if ($expiry !== null && $expiry !== '') {
        $ts = strtotime($expiry);
        if ($ts !== false && time() > ($ts + 86400)) {
            return 0.0;
        }
    }
    $minCart = astrani_fs_number($fields['minCartEur'] ?? null) ?? 0.0;
    if ($subtotalEur < $minCart) {
        return 0.0;
    }
    $type = astrani_fs_string($fields['type'] ?? null);
    $value = astrani_fs_number($fields['value'] ?? null) ?? 0.0;
    if ($type === 'percentage' && $value > 0 && $value <= 100) {
        return round(($subtotalEur * $value) / 100, 2);
    }
    if ($type === 'fixed' && $value > 0) {
        return min($subtotalEur, round($value, 2));
    }
    return 0.0;
}

function astrani_validate_and_compute_totals(array $body): array {
    $rawItems = $body['items'] ?? null;
    if (!is_array($rawItems) || count($rawItems) === 0 || count($rawItems) > 50) {
        return ['error' => 'Panier invalide ou vide.'];
    }
    $subtotalEur = 0.0;
    foreach ($rawItems as $r) {
        if (!is_array($r)) {
            return ['error' => 'Article invalide.'];
        }
        $productId = astrani_sanitize_text($r['productId'] ?? '', 128);
        $name = astrani_sanitize_text($r['name'] ?? '', 140);
        $qtyRaw = $r['quantity'] ?? null;
        $quantity = is_numeric($qtyRaw) ? (int)$qtyRaw : 0;
        $unitEur = is_numeric($r['unitEur'] ?? null) ? (float)$r['unitEur'] : 0.0;

        if ($name === '' || $quantity < 1 || $quantity > 20 || (string)$quantity !== (string)(int)$qtyRaw) {
            return ['error' => 'Quantité ou libellé invalide.'];
        }
        if (!is_finite($unitEur) || $unitEur <= 0 || $unitEur > 5000) {
            return ['error' => 'Montant unitaire invalide.'];
        }
        if ($productId !== '') {
            $serverPrice = astrani_fetch_authoritative_price_eur($productId);
            if ($serverPrice !== null) {
                if (abs($serverPrice - $unitEur) > 0.5) {
                    return ['error' => 'Le tarif d’un article a changé. Actualisez votre panier avant de payer.'];
                }
                $unitEur = $serverPrice;
            }
        }
        $subtotalEur += round($unitEur, 2) * $quantity;
    }

    $subtotalEur = round($subtotalEur, 2);
    $rawDiscount = is_numeric($body['discountEur'] ?? null) ? (float)$body['discountEur'] : 0.0;
    $promoCode = astrani_sanitize_text($body['promoCode'] ?? '', 40);
    $rawShipping = is_numeric($body['shippingEur'] ?? null) ? (float)$body['shippingEur'] : 0.0;

    if ($promoCode !== '') {
        $serverDiscount = astrani_fetch_authoritative_promo_discount($promoCode, $subtotalEur);
        if ($serverDiscount !== null) {
            $rawDiscount = $serverDiscount;
        }
    } elseif ($rawDiscount > 0) {
        $rawDiscount = 0.0;
    }

    if (!is_finite($rawDiscount) || $rawDiscount < 0 || $rawDiscount > $subtotalEur) {
        return ['error' => 'Remise invalide.'];
    }
    if (!is_finite($rawShipping) || $rawShipping < 0 || $rawShipping > 500) {
        return ['error' => 'Frais de livraison invalides.'];
    }

    $discountEur = round($rawDiscount, 2);
    $shippingEur = round($rawShipping, 2);
    $totalEur = round(max(0.0, $subtotalEur - $discountEur) + $shippingEur, 2);

    if ($totalEur <= 0 || $totalEur > 50000) {
        return ['error' => 'Montant total hors limites.'];
    }

    return [
        'subtotalEur' => $subtotalEur,
        'discountEur' => $discountEur,
        'shippingEur' => $shippingEur,
        'totalEur' => $totalEur,
    ];
}

function astrani_get_cinetpay_token(bool $forceRefresh = false): array {
    $cfg = astrani_get_cinetpay_config();
    if (!$cfg['configured']) {
        return ['ok' => false, 'status' => 503, 'code' => 'NOT_CONFIGURED', 'error' => 'CinetPay credentials not configured'];
    }

    $fingerprint = hash('sha256', $cfg['baseUrl'] . "\0" . $cfg['apiKey'] . "\0" . $cfg['apiPassword']);
    $cacheFile = rtrim(sys_get_temp_dir(), '/\\') . '/astrani_cp_tok_' . substr($fingerprint, 0, 16) . '.json';

    if (!$forceRefresh && is_file($cacheFile)) {
        $cached = json_decode((string)@file_get_contents($cacheFile), true);
        if (
            is_array($cached)
            && ($cached['fp'] ?? '') === $fingerprint
            && !empty($cached['token'])
            && is_string($cached['token'])
            && ((int)($cached['expiresAt'] ?? 0)) > (time() + 60)
        ) {
            return ['ok' => true, 'token' => $cached['token']];
        }
    }

    $payload = json_encode([
        'api_key' => $cfg['apiKey'],
        'api_password' => $cfg['apiPassword'],
    ]);
    $res = astrani_http_request(
        'POST',
        $cfg['baseUrl'] . '/v1/oauth/login',
        ['Content-Type: application/json', 'Accept: application/json'],
        $payload ?: '{}',
        15
    );
    $json = $res['json'];
    $token = $json['access_token'] ?? ($json['data']['access_token'] ?? '');

    if (!$res['ok'] || !is_string($token) || $token === '') {
        $desc = astrani_sanitize_cinetpay_error(
            $json['description'] ?? $json['message'] ?? $json['error'] ?? $json['status'] ?? ('HTTP ' . $res['status'])
        );
        return [
            'ok' => false,
            'status' => $res['status'] ?: 502,
            'code' => isset($json['code']) ? (string)$json['code'] : '',
            'cinetpayStatus' => isset($json['status']) ? (string)$json['status'] : '',
            'error' => $desc,
        ];
    }

    $expiresIn = (int)($json['expires_in'] ?? ($json['data']['expires_in'] ?? 3600));
    $ttl = $expiresIn > 120 ? $expiresIn : 3600;
    @file_put_contents($cacheFile, json_encode([
        'fp' => $fingerprint,
        'token' => $token,
        'expiresAt' => time() + $ttl,
    ]));

    return ['ok' => true, 'token' => $token];
}

function astrani_format_cinetpay_error(array $err, string $locale, string $fallback): string {
    $code = (string)($err['code'] ?? '');
    $st = strtoupper((string)($err['cinetpayStatus'] ?? ''));
    $detail = astrani_sanitize_cinetpay_error((string)($err['error'] ?? ''));
    $status = (int)($err['status'] ?? 502);

    if ($code === '1005' || $st === 'INVALID_CREDENTIALS') {
        return $locale === 'fr'
            ? 'Identifiants CinetPay refusés (code 1005) : vérifiez CINETPAY_API_KEY et CINETPAY_API_PASSWORD sur le serveur.'
            : 'CinetPay rejected credentials (code 1005): verify CINETPAY_API_KEY and CINETPAY_API_PASSWORD on the server.';
    }
    if ($status === 403 || preg_match('/ip|whitelist|forbidden|unauthorized|access/i', $st . ' ' . $detail)) {
        $label = $code !== '' ? $code : (string)$status;
        return $locale === 'fr'
            ? "Accès CinetPay refusé ({$label}" . ($detail !== '' ? " : {$detail}" : '') . '). Vérifiez la liste blanche IP dans votre tableau de bord CinetPay.'
            : "CinetPay access denied ({$label}" . ($detail !== '' ? ": {$detail}" : '') . '). Check the IP whitelist in your CinetPay dashboard.';
    }
    if ($detail !== '') {
        $label = $code !== '' ? $code : ($st !== '' ? $st : (string)$status);
        return "CinetPay ({$label}) : {$detail}";
    }
    return $fallback;
}

function astrani_cinetpay_fetch(string $method, string $path, ?string $body = null): array {
    $cfg = astrani_get_cinetpay_config();
    $tok = astrani_get_cinetpay_token(false);
    if (!$tok['ok']) {
        return ['ok' => false, 'status' => $tok['status'] ?? 502, 'json' => [], 'authError' => $tok];
    }

    $doReq = static function (string $bearer) use ($method, $cfg, $path, $body): array {
        $headers = [
            'Accept: application/json',
            'Authorization: Bearer ' . $bearer,
        ];
        if ($body !== null) {
            $headers[] = 'Content-Type: application/json';
        }
        return astrani_http_request($method, $cfg['baseUrl'] . $path, $headers, $body, 15);
    };

    $first = $doReq($tok['token']);
    if ($first['status'] !== 401 && $first['status'] !== 422) {
        return $first;
    }
    if ($first['status'] === 422) {
        $code = (string)($first['json']['code'] ?? '');
        $st = strtoupper((string)($first['json']['status'] ?? ''));
        if ($code !== '1002' && $st !== 'INVALID_TOKEN') {
            return $first;
        }
    }

    $fresh = astrani_get_cinetpay_token(true);
    if (!$fresh['ok']) {
        return ['ok' => false, 'status' => $fresh['status'] ?? 502, 'json' => [], 'authError' => $fresh];
    }
    return $doReq($fresh['token']);
}

function astrani_check_cinetpay_transaction(string $transactionId): array {
    $res = astrani_cinetpay_fetch('GET', '/v1/payment/' . rawurlencode($transactionId));
    if (isset($res['authError'])) {
        return ['ok' => false, 'authError' => $res['authError']];
    }
    $json = $res['json'];
    $data = is_array($json['data'] ?? null) ? $json['data'] : [];
    $rawStatus = $data['transaction_status'] ?? $data['status'] ?? $json['transaction_status'] ?? $json['status'] ?? 'UNKNOWN';
    $status = strtoupper((string)$rawStatus);
    $paidStatuses = ['SUCCESS', 'SUCCEEDED', 'ACCEPTED', 'VALIDATED', 'COMPLETED', 'PAID'];

    return [
        'ok' => $res['ok'],
        'code' => isset($json['code']) ? (string)$json['code'] : '',
        'message' => isset($json['message']) ? (string)$json['message'] : '',
        'paid' => in_array($status, $paidStatuses, true),
        'status' => $status,
        'amount' => $data['amount'] ?? ($json['amount'] ?? null),
        'currency' => (string)($data['currency'] ?? ($json['currency'] ?? 'XOF')),
        'paymentMethod' => $data['payment_method'] ?? ($json['payment_method'] ?? null),
        'paymentDate' => $data['payment_date'] ?? ($json['payment_date'] ?? null),
        'transactionId' => $transactionId,
    ];
}

function astrani_verify_cinetpay_signature(string $rawBody, string $sigHeader, string $secret): bool {
    if ($sigHeader === '' || $secret === '') {
        return false;
    }
    $candidates = [];
    foreach (explode(',', trim($sigHeader)) as $part) {
        $eq = strpos($part, '=');
        if ($eq !== false && $eq > 0) {
            $k = strtolower(trim(substr($part, 0, $eq)));
            $v = trim(substr($part, $eq + 1));
            if (($k === 'v1' || $k === 'sha256') && $v !== '') {
                $candidates[] = $v;
            }
        } elseif (trim($part) !== '') {
            $candidates[] = trim($part);
        }
    }
    if (count($candidates) === 0) {
        return false;
    }
    $expected = hash_hmac('sha256', $rawBody, $secret);
    foreach ($candidates as $sig) {
        if (hash_equals($expected, strtolower($sig))) {
            return true;
        }
    }
    return false;
}
