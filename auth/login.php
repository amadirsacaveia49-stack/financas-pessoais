<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../utils/jwt.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') error('Método não permitido', 405);

$body     = get_body();
$email    = trim($body['email']    ?? '');
$password = trim($body['password'] ?? '');

if (!$email || !$password) error('Email e password são obrigatórios');

$db = (new Database())->getConnection();

$stmt = $db->prepare('SELECT id, name, email, password_hash, language, role, is_active FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    error('Credenciais inválidas', 401);
}

if (!$user['is_active']) {
    error('Conta desactivada. Contacta o administrador.', 403);
}

$token = JWT::encode([
    'sub'      => $user['id'],
    'name'     => $user['name'],
    'email'    => $user['email'],
    'language' => $user['language'],
    'role'     => $user['role'],
    'iat'      => time(),
    'exp'      => time() + 60 * 60 * 8, // 8 horas
]);

respond([
    'token' => $token,
    'user'  => [
        'id'       => $user['id'],
        'name'     => $user['name'],
        'email'    => $user['email'],
        'language' => $user['language'],
        'role'     => $user['role'],
    ],
]);
