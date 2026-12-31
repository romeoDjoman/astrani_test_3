<?php
declare(strict_types=1);

require_once __DIR__ . '/cinetpay-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    astrani_json_response(405, ['error' => 'Méthode non autorisée.']);
}

$cfg = astrani_get_cinetpay_config();
$body = astrani_read_json_body();
$locale = ($body['locale'] ?? 'fr') === 'en' ? 'en' : 'fr';

if (!$cfg['configured']) {
    astrani_json_response(503, [
        'code' => 'CINETPAY_NOT_CONFIGURED',
        'error' => $locale === 'fr'
            ? 'CinetPay n’est pas encore activé sur le serveur. Ajoutez CINETPAY_API_KEY et CINETPAY_API_PASSWORD dans astrani-secrets.php.'
            : 'CinetPay is not configured on the server yet. Add CINETPAY_API_KEY and CINETPAY_API_PASSWORD in astrani-secrets.php.',
    ]);
}

$orderRef = astrani_sanitize_text($body['orderRef'] ?? '', 40);
$customerName = astrani_sanitize_text($body['customerName'] ?? '', 100);
$customerEmail = strtolower(astrani_sanitize_text($body['customerEmail'] ?? '', 160));
$customerPhone = astrani_sanitize_text($body['customerPhone'] ?? '', 30);
$rawCountry = strtoupper(astrani_sanitize_text($body['countryCode'] ?? 'CI', 2));
$countryCode = preg_match('/^[A-Z]{2}$/', $rawCountry) ? $rawCountry : 'CI';

if (!astrani_is_valid_order_ref($orderRef)) {
    astrani_json_response(400, ['error' => $locale === 'fr' ? 'Référence de commande invalide.' : 'Invalid order reference.']);
}
if ($customerName === '' || !astrani_is_valid_email($customerEmail)) {
    astrani_json_response(400, ['error' => $locale === 'fr' ? 'Coordonnées client invalides.' : 'Invalid customer details.']);
}

$totals = astrani_validate_and_compute_totals($body);
if (isset($totals['error'])) {
    astrani_json_response(400, ['error' => $totals['error']]);
}

// CinetPay requires XOF amounts to be an integer multiple of 5 (>= 100 FCFA)
$amountXof = max(100, (int)(round(($totals['totalEur'] * ASTRANI_FX_XOF) / 5) * 5));
$nonce = strtoupper(bin2hex(random_bytes(3)));
$cleanRef = preg_replace('/[^A-Za-z0-9-]/', '', $orderRef) ?? 'ORD';
$transactionId = substr($cleanRef . '-' . $nonce, 0, 50);

$nameParts = preg_split('/\s+/', $customerName, -1, PREG_SPLIT_NO_EMPTY) ?: [$customerName];
$firstName = mb_substr($nameParts[0] ?? $customerName, 0, 60);
$lastName = mb_substr(count($nameParts) > 1 ? implode(' ', array_slice($nameParts, 1)) : $firstName, 0, 60);
$baseUrl = astrani_resolve_base_url();

$basePayload = [
    'merchant_transaction_id' => $transactionId,
    'amount' => $amountXof,
    'currency' => 'XOF',
    'designation' => astrani_sanitize_cinetpay_description('Commande ASTRANI ' . $orderRef),
    'lang' => $locale,
    'client_first_name' => $firstName,
    'client_last_name' => $lastName,
    'client_email' => $customerEmail,
    'success_url' => $baseUrl . '/?payment=success&provider=cinetpay&ref=' . rawurlencode($orderRef) . '&tx=' . rawurlencode($transactionId),
    'failed_url' => $baseUrl . '/?payment=cancelled&provider=cinetpay&ref=' . rawurlencode($orderRef) . '&tx=' . rawurlencode($transactionId),
    'notify_url' => $baseUrl . '/api/payments/cinetpay-notify.php',
];

$normalizedPhone = astrani_normalize_cinetpay_phone($customerPhone, $countryCode);
$initialPayload = $normalizedPhone !== null
    ? array_merge($basePayload, ['client_phone_number' => $normalizedPhone])
    : $basePayload;

$res = astrani_cinetpay_fetch('POST', '/v1/payment', json_encode($initialPayload) ?: '{}');
if (isset($res['authError'])) {
    astrani_json_response(502, [
        'error' => astrani_format_cinetpay_error(
            $res['authError'],
            $locale,
            $locale === 'fr' ? 'Erreur de communication avec CinetPay.' : 'Error communicating with CinetPay.'
        ),
    ]);
}

$json = $res['json'];
$paymentUrl = $json['payment_url'] ?? ($json['data']['payment_url'] ?? null);

// Retry without client_phone_number if CinetPay rejects the phone format
if ($normalizedPhone !== null && (!$res['ok'] || !astrani_is_allowed_cinetpay_url($paymentUrl))) {
    $retry = astrani_cinetpay_fetch('POST', '/v1/payment', json_encode($basePayload) ?: '{}');
    if (!isset($retry['authError'])) {
        $res = $retry;
        $json = $res['json'];
        $paymentUrl = $json['payment_url'] ?? ($json['data']['payment_url'] ?? null);
    }
}

if (!$res['ok'] || !astrani_is_allowed_cinetpay_url($paymentUrl)) {
    $detail = astrani_sanitize_cinetpay_error(
        $json['description'] ?? $json['message'] ?? $json['error'] ?? $json['status'] ?? ''
    );
    $label = isset($json['code']) ? (string)$json['code'] : (string)$res['status'];
    $userMsg = $detail !== ''
        ? "CinetPay ({$label}) : {$detail}"
        : ($locale === 'fr'
            ? 'Impossible d’initialiser le paiement CinetPay.'
            : 'Unable to initialize CinetPay payment.');
    $out = ['error' => $userMsg];
    if (isset($json['code'])) {
        $out['cinetpayCode'] = (string)$json['code'];
    }
    astrani_json_response(502, $out);
}

astrani_json_response(200, [
    'paymentUrl' => $paymentUrl,
    'paymentToken' => $json['payment_token']
        ?? ($json['data']['payment_token']
        ?? ($json['transaction_id']
        ?? ($json['data']['transaction_id'] ?? null))),
    'transactionId' => $transactionId,
    'amountXof' => $amountXof,
    'currency' => 'XOF',
]);
