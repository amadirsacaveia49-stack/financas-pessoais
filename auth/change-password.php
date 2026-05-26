<?php
// Permite trocar a password estando autenticado (sem precisar de token de reset)
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') error('Método não permitido', 405);

$currentUser = auth_required();
$body        = get_body();
$currentPwd  = trim($body['current_password'] ?? '');
$newPwd      = trim($body['new_password']     ?? '');

if (!$currentPwd || !$newPwd) error('Password actual e nova password são obrigatórias');
if (strlen($newPwd) < 6)      error('A nova password deve ter pelo menos 6 caracteres');

$db = (new Database())->getConnection();

// Verificar password actual
$stmt = $db->prepare('SELECT password_hash FROM users WHERE id = ?');
$stmt->execute([$currentUser['sub']]);
$user = $stmt->fetch();

if (!$user || !password_verify($currentPwd, $user['password_hash'])) {
    error('Password actual incorrecta', 401);
}

// Actualizar password
$hash = password_hash($newPwd, PASSWORD_BCRYPT);
$db->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
   ->execute([$hash, $currentUser['sub']]);

respond(['message' => 'Password alterada com sucesso']);
