<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

admin_required();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') error('Método não permitido', 405);

$db = (new Database())->getConnection();

$totals = $db->query("
    SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
        (SELECT COUNT(*) FROM users WHERE role = 'user' AND is_active = 1) AS active_users,
        (SELECT COUNT(*) FROM users WHERE role = 'user' AND is_active = 0) AS inactive_users,
        (SELECT COUNT(*) FROM transactions) AS total_transactions,
        (SELECT COALESCE(SUM(amount),0) FROM transactions WHERE type = 'income') AS total_income,
        (SELECT COALESCE(SUM(amount),0) FROM transactions WHERE type = 'expense') AS total_expense,
        (SELECT COUNT(*) FROM goals) AS total_goals,
        (SELECT COUNT(*) FROM users WHERE role='user' AND DATE(created_at) = CURDATE()) AS new_users_today
")->fetch();

$growth = $db->query("
    SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, COUNT(*) AS count
    FROM users
    WHERE role = 'user' AND created_at >= DATE_SUB(NOW(), INTERVAL 5 MONTH)
    GROUP BY month ORDER BY month
")->fetchAll();

$topUsers = $db->query("
    SELECT u.id, u.name, u.email, u.is_active,
           COUNT(t.id) AS tx_count,
           COALESCE(SUM(CASE WHEN t.type='income'  THEN t.amount ELSE 0 END),0) AS total_income,
           COALESCE(SUM(CASE WHEN t.type='expense' THEN t.amount ELSE 0 END),0) AS total_expense
    FROM users u
    LEFT JOIN transactions t ON t.user_id = u.id
    WHERE u.role = 'user'
    GROUP BY u.id, u.name, u.email, u.is_active
    ORDER BY tx_count DESC
    LIMIT 10
")->fetchAll();

$recentActivity = $db->query("
    SELECT DATE(created_at) AS day, COUNT(*) AS count,
           SUM(CASE WHEN type='income'  THEN amount ELSE 0 END) AS income,
           SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS expense
    FROM transactions
    WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 DAY)
    GROUP BY day ORDER BY day
")->fetchAll();

respond([
    'totals'         => $totals,
    'growth'         => $growth,
    'topUsers'       => $topUsers,
    'recentActivity' => $recentActivity,
]);
