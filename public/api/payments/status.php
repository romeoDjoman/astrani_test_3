<?php
declare(strict_types=1);

require_once __DIR__ . '/cinetpay-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    astrani_json_response(405, ['error' => 'Méthode non autorisée.']);
}

$cp = astrani_get_cinetpay_config();
$stripeKey = astrani_get_secret('STRIPE_SECRET_KEY');
$stripeWebhook = astrani_get_secret('STRIPE_WEBHOOK_SECRET');
$stripeConfigured = $stripeKey !== '';
$stripeMode = !$stripeConfigured
    ? 'unconfigured'
    : (str_starts_with($stripeKey, 'sk_live_') ? 'live' : 'test');

astrani_json_response(200, [
    'stripeConfigured' => $stripeConfigured,
    'stripeMode' => $stripeMode,
    'stripeWebhookConfigured' => $stripeWebhook !== '',
    'cinetpayConfigured' => $cp['configured'],
    'cinetpayMode' => $cp['mode'],
    'cinetpayWebhookSecretConfigured' => $cp['webhookSecret'] !== '',
]);
