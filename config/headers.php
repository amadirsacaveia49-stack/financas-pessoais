<?php
// ── Corrigir token Authorization no Apache ──
// Sem isto, o Apache não passa o header Authorization ao PHP
if (!isset($_SERVER['HTTP_AUTHORIZATION'])) {
    if (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $_SERVER['HTTP_AUTHORIZATION'] = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('apache_request_headers')) {
        $apacheHeaders = apache_request_headers();
        $authKey = 'Authorization';
        if (!isset($apacheHeaders[$authKey])) {
            foreach ($apacheHeaders as $k => $v) {
                if (strtolower($k) === 'authorization') { $authKey = $k; break; }
            }
        }
        if (isset($apacheHeaders[$authKey])) {
            $_SERVER['HTTP_AUTHORIZATION'] = $apacheHeaders[$authKey];
        }
    }
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header("Access-Control-Allow-Origin: $origin");
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
