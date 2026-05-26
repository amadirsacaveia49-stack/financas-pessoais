<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = auth_required();
$userId = $user['sub'];
$db     = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET /transactions — listar com filtros opcionais
if ($method === 'GET') {
    $where  = ['t.user_id = :uid'];
    $params = [':uid' => $userId];

    if (!empty($_GET['type'])) {
        $where[]          = 't.type = :type';
        $params[':type']  = $_GET['type'];
    }
    if (!empty($_GET['category_id'])) {
        $where[]           = 't.category_id = :cat';
        $params[':cat']    = (int) $_GET['category_id'];
    }
    if (!empty($_GET['from'])) {
        $where[]           = 't.date >= :from';
        $params[':from']   = $_GET['from'];
    }
    if (!empty($_GET['to'])) {
        $where[]         = 't.date <= :to';
        $params[':to']   = $_GET['to'];
    }
    if (!empty($_GET['search'])) {
        $where[]             = 't.notes LIKE :search';
        $params[':search']   = '%' . $_GET['search'] . '%';
    }

    $sql = 'SELECT t.*, c.name AS category_name, c.icon AS category_icon, c.color AS category_color
            FROM transactions t
            LEFT JOIN categories c ON t.category_id = c.id
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY t.date DESC, t.id DESC
            LIMIT 500';

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    respond($stmt->fetchAll());
}

// POST /transactions — criar
if ($method === 'POST') {
    $body = get_body();
    $type        = $body['type']        ?? '';
    $amount      = (float)($body['amount']  ?? 0);
    $categoryId  = (int)($body['category_id'] ?? 0);
    $date        = $body['date']        ?? date('Y-m-d');
    $notes       = trim($body['notes'] ?? '');

    if (!in_array($type, ['income', 'expense'])) error('Tipo inválido');
    if ($amount <= 0) error('Montante deve ser positivo');
    if (!$categoryId)  error('Categoria é obrigatória');

    $stmt = $db->prepare(
        'INSERT INTO transactions (user_id, type, amount, category_id, date, notes)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$userId, $type, $amount, $categoryId, $date, $notes]);
    respond(['message' => 'Transacção criada', 'id' => $db->lastInsertId()], 201);
}

// PUT /transactions?id=X — actualizar
if ($method === 'PUT') {
    $id   = (int)($_GET['id'] ?? 0);
    $body = get_body();
    if (!$id) error('ID em falta');

    // Verifica que pertence ao utilizador
    $stmt = $db->prepare('SELECT id FROM transactions WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    if (!$stmt->fetch()) error('Transacção não encontrada', 404);

    $fields  = [];
    $params  = [];
    $allowed = ['type', 'amount', 'category_id', 'date', 'notes'];
    foreach ($allowed as $f) {
        if (array_key_exists($f, $body)) {
            $fields[]  = "$f = ?";
            $params[]  = $body[$f];
        }
    }
    if (!$fields) error('Nenhum campo para actualizar');

    $params[] = $id;
    $db->prepare('UPDATE transactions SET ' . implode(', ', $fields) . ' WHERE id = ?')
       ->execute($params);

    respond(['message' => 'Transacção actualizada']);
}

// DELETE /transactions?id=X
if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) error('ID em falta');

    $stmt = $db->prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    if (!$stmt->rowCount()) error('Transacção não encontrada', 404);

    respond(['message' => 'Transacção eliminada']);
}

error('Método não suportado', 405);
