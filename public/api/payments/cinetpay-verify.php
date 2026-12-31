<?php
declare(strict_types=1);

require_once __DIR__ . '/cinetpay-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    astrani_json_response(405, ['error' => 'Méthode non autorisée.']);
}

$cfg = astrani_get_cinetpay_config();
if (!$cfg['configured']) {
    astrani_json_response(503, [
        'code' => 'CINETPAY_NOT_CONFIGURED',
        'error' => 'CinetPay non configuré.',
    ]);
}

$body = astrani_read_json_body();
$txId = astrani_sanitize_text($body['transactionId'] ?? '', 80);
if (!preg_match('/^[A-Za-z0-9_-]{4,80}$/', $txId)) {
    astrani_json_response(400, ['error' => 'Identifiant de transaction invalide.']);
}

$result = astrani_check_cinetpay_transaction($txId);
if (isset($result['authError'])) {
    astrani_json_response(502, [
        'error' => astrani_format_cinetpay_error(
            $result['authError'],
            'fr',
            'Erreur lors de la vérification CinetPay.'
        ),
    ]);
}

astrani_json_response(200, $result);
