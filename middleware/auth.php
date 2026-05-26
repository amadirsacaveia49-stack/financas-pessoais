<?php
require_once __DIR__ . '/../utils/jwt.php';

function auth_required(): array {
    // Tentar obter o token de várias fontes (compatibilidade com Apache/Nginx/CGI)
    $header = '';

    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        $header = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('apache_request_headers')) {
        $apacheHeaders = apache_request_headers();
        foreach ($apacheHeaders as $key => $val) {
            if (strtolower($key) === 'authorization') {
                $header = $val;
                break;
            }
        }
    }

    // Também aceitar token via query string (para compatibilidade com exports)
    if (empty($header) && !empty($_GET['token'])) {
        $token = trim($_GET['token']);
        try {
            return JWT::decode($token);
        } catch (Exception $e) {
            http_response_code(401);
            echo json_encode(['error' => 'Token inválido: ' . $e->getMessage()]);
            exit;
        }
    }

    if (empty($header) || !str_starts_with($header, 'Bearer ')) {
        http_response_code(401);
        echo json_encode(['error' => 'Token em falta. Faz login novamente.']);
        exit;
    }

    $token = trim(substr($header, 7));

    try {
        return JWT::decode($token);
    } catch (Exception $e) {
        http_response_code(401);
        echo json_encode(['error' => $e->getMessage()]);
        exit;
    }
}

function admin_required(): array {
    $user = auth_required();
    if (($user['role'] ?? 'user') !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Acesso reservado a administradores']);
        exit;
    }
    return $user;
}

// Devolve o corpo do pedido como array associativo
function get_body(): array {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

// Resposta de sucesso
function respond(mixed $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

// Resposta de erro
function error(string $msg, int $code = 400): void {
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}
