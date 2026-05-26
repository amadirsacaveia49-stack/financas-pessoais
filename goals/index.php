<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = auth_required();
$userId = $user['sub'];
$db     = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET — listar metas
if ($method === 'GET') {
    $stmt = $db->prepare(
        'SELECT *, ROUND(saved_amount / target_amount * 100, 1) AS progress_pct
         FROM goals WHERE user_id = ? ORDER BY deadline ASC'
    );
    $stmt->execute([$userId]);
    respond($stmt->fetchAll());
}

// POST — criar meta
if ($method === 'POST') {
    $body          = get_body();
    $title         = trim($body['title']          ?? '');
    $targetAmount  = (float)($body['target_amount']  ?? 0);
    $savedAmount   = (float)($body['saved_amount']   ?? 0);
    $deadline      = $body['deadline']      ?? null;
    $description   = trim($body['description']   ?? '');

    if (!$title)          error('Título é obrigatório');
    if ($targetAmount <= 0) error('Valor alvo deve ser positivo');

    $stmt = $db->prepare(
        'INSERT INTO goals (user_id, title, target_amount, saved_amount, deadline, description)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$userId, $title, $targetAmount, $savedAmount, $deadline, $description]);
    respond(['message' => 'Meta criada', 'id' => $db->lastInsertId()], 201);
}

// PUT — actualizar meta (inclui adicionar depósito)
if ($method === 'PUT') {
    $id   = (int)($_GET['id'] ?? 0);
    $body = get_body();
    if (!$id) error('ID em falta');

    $stmt = $db->prepare('SELECT id, saved_amount FROM goals WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    $goal = $stmt->fetch();
    if (!$goal) error('Meta não encontrada', 404);

    // Depositar valor adicional
    if (isset($body['deposit'])) {
        $deposit = (float) $body['deposit'];
        if ($deposit <= 0) error('Valor de depósito inválido');
        $db->prepare('UPDATE goals SET saved_amount = saved_amount + ? WHERE id = ?')
           ->execute([$deposit, $id]);
        respond(['message' => 'Depósito registado']);
    }

    // Actualização geral
    $fields = []; $params = [];
    foreach (['title','target_amount','saved_amount','deadline','description'] as $f) {
        if (array_key_exists($f, $body)) { $fields[] = "$f = ?"; $params[] = $body[$f]; }
    }
    if (!$fields) error('Nenhum campo para actualizar');
    $params[] = $id;
    $db->prepare('UPDATE goals SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
    respond(['message' => 'Meta actualizada']);
}

// DELETE
if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) error('ID em falta');
    $stmt = $db->prepare('DELETE FROM goals WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    if (!$stmt->rowCount()) error('Meta não encontrada', 404);
    respond(['message' => 'Meta eliminada']);
}

error('Método não suportado', 405);
