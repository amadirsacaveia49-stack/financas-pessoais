<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../utils/jwt.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') error('Método não permitido', 405);

$body  = get_body();
$email = trim($body['email'] ?? '');

if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) error('Email inválido');

$db = (new Database())->getConnection();

$stmt = $db->prepare('SELECT id, name FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

// Sempre responde com sucesso (não revela se o email existe)
if (!$user) {
    respond(['message' => 'Se o email existir, receberás as instruções em breve.']);
}

// Gerar token de reset (válido 2 horas)
$token     = bin2hex(random_bytes(32));
$expiresAt = date('Y-m-d H:i:s', time() + 7200);

$stmt = $db->prepare(
    'INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE token = VALUES(token), expires_at = VALUES(expires_at)'
);
$stmt->execute([$user['id'], $token, $expiresAt]);

// ── Gerar link de reset ──
// IMPORTANT: Alterar o domínio abaixo para o teu domínio real em produção
$baseUrl   = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost:4200');
$resetLink = "http://localhost:4200/auth/reset-password?token=$token";

// ── Tentar enviar email ──
$subject = 'Recuperação de Password — FinançasPro';
$message = "Olá {$user['name']},\n\n"
         . "Recebemos um pedido para redefinir a tua password.\n\n"
         . "Clica no link abaixo para criar uma nova password:\n\n"
         . "$resetLink\n\n"
         . "O link expira em 2 horas.\n\n"
         . "Se não foste tu a pedir esta alteração, ignora este email.\n\n"
         . "Equipa FinançasPro";

$headers = "From: noreply@financaspro.ao\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n"
         . "X-Mailer: PHP/" . phpversion();

$emailSent = @mail($email, $subject, $message, $headers);

// ── Resposta inclui o token (para ambientes sem SMTP) ──
// Em produção, remove o campo 'reset_token' da resposta
respond([
    'message'     => 'Se o email existir, receberás as instruções em breve.',
    'reset_token' => $token,          // REMOVER EM PRODUÇÃO — apenas para desenvolvimento
    'reset_link'  => $resetLink,      // REMOVER EM PRODUÇÃO — apenas para desenvolvimento
    'email_sent'  => $emailSent,
]);
