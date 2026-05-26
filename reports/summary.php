<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = auth_required();
$userId = $user['sub'];
$db     = (new Database())->getConnection();

$month = $_GET['month'] ?? date('Y-m');  // ex: 2026-05
$from  = $month . '-01';
$to    = date('Y-m-t', strtotime($from));

// Totais do mês
$stmt = $db->prepare(
    'SELECT type, SUM(amount) AS total
     FROM transactions
     WHERE user_id = ? AND date BETWEEN ? AND ?
     GROUP BY type'
);
$stmt->execute([$userId, $from, $to]);
$totals   = ['income' => 0, 'expense' => 0];
foreach ($stmt->fetchAll() as $row) {
    $totals[$row['type']] = (float) $row['total'];
}
$totals['balance'] = $totals['income'] - $totals['expense'];

// Despesas por categoria (para gráfico de pizza)
$stmt = $db->prepare(
    'SELECT c.name, c.color, SUM(t.amount) AS total
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = ? AND t.type = "expense" AND t.date BETWEEN ? AND ?
     GROUP BY c.id
     ORDER BY total DESC
     LIMIT 8'
);
$stmt->execute([$userId, $from, $to]);
$byCategory = $stmt->fetchAll();

// Evolução mensal dos últimos 6 meses (para gráfico de linha)
$stmt = $db->prepare(
    'SELECT DATE_FORMAT(date, "%Y-%m") AS month,
            SUM(CASE WHEN type = "income"  THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) AS expense
     FROM transactions
     WHERE user_id = ? AND date >= DATE_SUB(?, INTERVAL 5 MONTH)
     GROUP BY month
     ORDER BY month'
);
$stmt->execute([$userId, $from]);
$monthly = $stmt->fetchAll();

// Últimas 5 transacções
$stmt = $db->prepare(
    'SELECT t.*, c.name AS category_name, c.icon AS category_icon, c.color AS category_color
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = ?
     ORDER BY t.date DESC, t.id DESC
     LIMIT 5'
);
$stmt->execute([$userId]);
$recent = $stmt->fetchAll();

// Metas activas
$stmt = $db->prepare(
    'SELECT *, ROUND(saved_amount / target_amount * 100, 1) AS progress_pct
     FROM goals WHERE user_id = ? AND saved_amount < target_amount
     ORDER BY deadline ASC LIMIT 3'
);
$stmt->execute([$userId]);
$goals = $stmt->fetchAll();

respond([
    'totals'     => $totals,
    'byCategory' => $byCategory,
    'monthly'    => $monthly,
    'recent'     => $recent,
    'goals'      => $goals,
]);
