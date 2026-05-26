<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = auth_required();
$userId = $user['sub'];
$db     = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET — listar orçamentos do mês com gasto actual
if ($method === 'GET') {
    $month = $_GET['month'] ?? date('Y-m');
    $from  = $month . '-01';
    $to    = date('Y-m-t', strtotime($from));

    $stmt = $db->prepare(
        'SELECT b.id, b.category_id, b.month, b.amount AS budget,
                c.name AS category_name, c.color, c.icon,
                COALESCE(SUM(t.amount), 0) AS spent
         FROM budgets b
         JOIN categories c ON b.category_id = c.id
         LEFT JOIN transactions t ON t.category_id = b.category_id
             AND t.user_id = b.user_id
             AND t.type = "expense"
             AND t.date BETWEEN ? AND ?
         WHERE b.user_id = ? AND b.month = ?
         GROUP BY b.id
         ORDER BY c.name'
    );
    $stmt->execute([$from, $to, $userId, $month]);
    $rows = $stmt->fetchAll();

    foreach ($rows as &$r) {
        $r['spent']   = (float) $r['spent'];
        $r['budget']  = (float) $r['budget'];
        $r['pct']     = $r['budget'] > 0 ? round($r['spent'] / $r['budget'] * 100, 1) : 0;
        $r['remaining'] = $r['budget'] - $r['spent'];
    }

    respond($rows);
}

// POST — criar ou actualizar orçamento
if ($method === 'POST') {
    $body       = get_body();
    $categoryId = (int)($body['category_id'] ?? 0);
    $month      = $body['month'] ?? date('Y-m');
    $amount     = (float)($body['amount'] ?? 0);

    if (!$categoryId) error('Categoria obrigatória');
    if ($amount <= 0) error('Montante deve ser positivo');

    // Verifica que a categoria pertence ao utilizador
    $stmt = $db->prepare('SELECT id FROM categories WHERE id = ? AND user_id = ?');
    $stmt->execute([$categoryId, $userId]);
    if (!$stmt->fetch()) error('Categoria não encontrada', 404);

    // INSERT ou UPDATE
    $stmt = $db->prepare(
        'INSERT INTO budgets (user_id, category_id, month, amount)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE amount = VALUES(amount)'
    );
    $stmt->execute([$userId, $categoryId, $month, $amount]);
    respond(['message' => 'Orçamento guardado', 'id' => $db->lastInsertId()], 201);
}

// DELETE — eliminar orçamento
if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) error('ID em falta');

    $stmt = $db->prepare('DELETE FROM budgets WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    if (!$stmt->rowCount()) error('Orçamento não encontrado', 404);

    respond(['message' => 'Orçamento eliminado']);
}

error('Método não suportado', 405);
