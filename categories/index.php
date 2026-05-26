<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = auth_required();
$userId = $user['sub'];
$db     = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET — listar categorias do utilizador
if ($method === 'GET') {
    $type = $_GET['type'] ?? null;
    $sql  = 'SELECT * FROM categories WHERE user_id = ?';
    $params = [$userId];
    if ($type) { $sql .= ' AND type = ?'; $params[] = $type; }
    $sql .= ' ORDER BY name';

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    respond($stmt->fetchAll());
}

// POST — criar categoria
if ($method === 'POST') {
    $body = get_body();
    $name  = trim($body['name']  ?? '');
    $type  = $body['type']  ?? '';
    $icon  = $body['icon']  ?? 'ti-tag';
    $color = $body['color'] ?? '#6b7280';

    if (!$name) error('Nome é obrigatório');
    if (!in_array($type, ['income', 'expense'])) error('Tipo inválido');

    $stmt = $db->prepare(
        'INSERT INTO categories (user_id, name, type, icon, color) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$userId, $name, $type, $icon, $color]);
    respond(['message' => 'Categoria criada', 'id' => $db->lastInsertId()], 201);
}

// PUT — actualizar
if ($method === 'PUT') {
    $id   = (int)($_GET['id'] ?? 0);
    $body = get_body();
    if (!$id) error('ID em falta');

    $stmt = $db->prepare('SELECT id FROM categories WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    if (!$stmt->fetch()) error('Categoria não encontrada', 404);

    $fields = []; $params = [];
    foreach (['name','type','icon','color'] as $f) {
        if (array_key_exists($f, $body)) { $fields[] = "$f = ?"; $params[] = $body[$f]; }
    }
    if (!$fields) error('Nenhum campo para actualizar');
    $params[] = $id;
    $db->prepare('UPDATE categories SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
    respond(['message' => 'Categoria actualizada']);
}

// DELETE
if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) error('ID em falta');

    // Verifica se existem transacções associadas
    $stmt = $db->prepare('SELECT COUNT(*) FROM transactions WHERE category_id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    if ($stmt->fetchColumn() > 0) error('Não podes eliminar uma categoria com transacções associadas');

    $stmt = $db->prepare('DELETE FROM categories WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    if (!$stmt->rowCount()) error('Categoria não encontrada', 404);
    respond(['message' => 'Categoria eliminada']);
}

error('Método não suportado', 405);
