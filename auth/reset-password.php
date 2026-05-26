<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') error('Método não permitido', 405);

$body        = get_body();
$token       = trim($body['token']    ?? '');
$newPassword = trim($body['password'] ?? '');

if (!$token || !$newPassword) error('Token e nova password são obrigatórios');
if (strlen($newPassword) < 6) error('A password deve ter pelo menos 6 caracteres');

$db = (new Database())->getConnection();

$stmt = $db->prepare(
    'SELECT user_id FROM password_resets WHERE token = ? AND expires_at > NOW()'
);
$stmt->execute([$token]);
$reset = $stmt->fetch();

if (!$reset) error('Link inválido ou expirado. Solicita um novo link de recuperação.', 401);

// Actualizar password
$hash = password_hash($newPassword, PASSWORD_BCRYPT);
$db->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
   ->execute([$hash, $reset['user_id']]);

// Apagar token usado
$db->prepare('DELETE FROM password_resets WHERE user_id = ?')
   ->execute([$reset['user_id']]);;

respond(['message' => 'Password redefinida com sucesso! Podes fazer login.']);
