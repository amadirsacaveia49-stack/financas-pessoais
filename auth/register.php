<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') error('Método não permitido', 405);

$body = get_body();
$name     = trim($body['name']     ?? '');
$email    = trim($body['email']    ?? '');
$password = trim($body['password'] ?? '');
$language = $body['language'] ?? 'pt';

// Validações básicas
if (!$name || !$email || !$password) error('Nome, email e password são obrigatórios');
if (!filter_var($email, FILTER_VALIDATE_EMAIL))  error('Email inválido');
if (strlen($password) < 6) error('A password deve ter pelo menos 6 caracteres');

$db = (new Database())->getConnection();

// Verificar se email já existe
$stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
$stmt->execute([$email]);
if ($stmt->fetch()) error('Este email já está registado');

// Criar utilizador
$hash = password_hash($password, PASSWORD_BCRYPT);
$stmt = $db->prepare(
    'INSERT INTO users (name, email, password_hash, language) VALUES (?, ?, ?, ?)'
);
$stmt->execute([$name, $email, $hash, $language]);
$userId = $db->lastInsertId();

// Categorias padrão para o novo utilizador
$defaultCategories = [
    ['Salário',      'income',  'ti-briefcase',  '#22c55e'],
    ['Freelance',    'income',  'ti-device-laptop', '#3b82f6'],
    ['Outros rendimentos', 'income', 'ti-plus', '#a855f7'],
    ['Alimentação',  'expense', 'ti-tools-kitchen-2', '#f97316'],
    ['Transporte',   'expense', 'ti-car',        '#ef4444'],
    ['Habitação',    'expense', 'ti-home',       '#8b5cf6'],
    ['Saúde',        'expense', 'ti-heart',      '#ec4899'],
    ['Lazer',        'expense', 'ti-device-gamepad', '#06b6d4'],
    ['Educação',     'expense', 'ti-school',     '#f59e0b'],
    ['Poupança',     'expense', 'ti-piggy-bank', '#10b981'],
];

$catStmt = $db->prepare(
    'INSERT INTO categories (user_id, name, type, icon, color) VALUES (?, ?, ?, ?, ?)'
);
foreach ($defaultCategories as $cat) {
    $catStmt->execute([$userId, ...$cat]);
}

respond(['message' => 'Conta criada com sucesso'], 201);
