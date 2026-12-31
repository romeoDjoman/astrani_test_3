<?php
declare(strict_types=1);

require_once __DIR__ . '/cinetpay-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    astrani_json_response(405, ['error' => 'Méthode non autorisée.']);
}

$cfg = astrani_get_cinetpay_config();
if (!$cfg['configured']) {
    astrani_json_response(503, ['error' => 'CinetPay not configured.']);
}

$rawBody = astrani_read_raw_body(1048576);
if ($cfg['webhookSecret'] !== '') {
    $sigHeader = (string)($_SERVER['HTTP_X_CINETPAY_SIGNATURE'] ?? '');
    if (!astrani_verify_cinetpay_signature($rawBody, $sigHeader, $cfg['webhookSecret'])) {
        astrani_json_response(401, ['error' => 'Invalid CinetPay webhook signature.']);
    }
}

$payload = [];
$trimmed = trim($rawBody);
if ($trimmed !== '' && str_starts_with($trimmed, '{')) {
    $decoded = json_decode($trimmed, true);
    if (!is_array($decoded)) {
        astrani_json_response(400, ['error' => 'Invalid webhook payload.']);
    }
    $payload = $decoded;
} elseif ($trimmed !== '') {
    parse_str($trimmed, $payload);
}

$dataObj = is_array($payload['data'] ?? null) ? $payload['data'] : [];
$txId = astrani_sanitize_text(
    $dataObj['merchant_transaction_id']
        ?? $payload['merchant_transaction_id']
        ?? $dataObj['transaction_id']
        ?? $payload['transaction_id']
        ?? $payload['cpm_trans_id']
        ?? '',
    80
);

if (!preg_match('/^[A-Za-z0-9_-]{4,80}$/', $txId)) {
    astrani_json_response(400, ['error' => 'Invalid transaction id.']);
}

$verified = astrani_check_cinetpay_transaction($txId);
if (isset($verified['authError'])) {
    astrani_json_response(502, ['error' => 'Failed to verify CinetPay transaction.']);
}

astrani_json_response(200, [
    'received' => true,
    'paid' => (bool)$verified['paid'],
    'status' => (string)$verified['status'],
]);
