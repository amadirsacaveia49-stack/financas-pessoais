<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../utils/jwt.php';

// Para CSV o token vem via query string (links de download)
$token = $_GET['token'] ?? '';
try {
    $user = JWT::decode($token);
} catch (Exception $e) {
    http_response_code(401);
    echo 'Token inválido';
    exit;
}
$userId = $user['sub'];
$db     = (new Database())->getConnection();

$from = $_GET['from'] ?? date('Y-m-01');
$to   = $_GET['to']   ?? date('Y-m-d');

$stmt = $db->prepare(
    'SELECT t.date, t.type, t.amount, c.name AS category, t.notes
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = ? AND t.date BETWEEN ? AND ?
     ORDER BY t.date DESC'
);
$stmt->execute([$userId, $from, $to]);
$rows = $stmt->fetchAll();

header('Content-Type: text/csv; charset=UTF-8');
header('Content-Disposition: attachment; filename="transacoes_' . $from . '_' . $to . '.csv"');

// BOM para Excel abrir correctamente em UTF-8
echo "\xEF\xBB\xBF";

$out = fopen('php://output', 'w');
fputcsv($out, ['Data', 'Tipo', 'Montante (Kz)', 'Categoria', 'Notas'], ';');
foreach ($rows as $row) {
    fputcsv($out, [
        $row['date'],
        $row['type'] === 'income' ? 'Receita' : 'Despesa',
        number_format((float)$row['amount'], 2, ',', '.'),
        $row['category'],
        $row['notes'],
    ], ';');
}
fclose($out);
