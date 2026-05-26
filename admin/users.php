<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$admin  = admin_required();
$db     = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $search = trim($_GET['search'] ?? '');
    $role   = $_GET['role']   ?? '';
    $active = $_GET['active'] ?? '';

    $where  = ['1=1'];
    $params = [];

    if ($search) {
        $where[]  = '(u.name LIKE ? OR u.email LIKE ?)';
        $params[] = "%$search%";
        $params[] = "%$search%";
    }
    if ($role !== '') {
        $where[]  = 'u.role = ?';
        $params[] = $role;
    }
    if ($active !== '') {
        $where[]  = 'u.is_active = ?';
        $params[] = (int)$active;
    }

    $sql = 'SELECT u.id, u.name, u.email, u.language, u.role, u.is_active, u.created_at,
                   COUNT(DISTINCT t.id) AS tx_count,
                   COUNT(DISTINCT g.id) AS goal_count
            FROM users u
            LEFT JOIN transactions t ON t.user_id = u.id
            LEFT JOIN goals g ON g.user_id = u.id
            WHERE ' . implode(' AND ', $where) . '
            GROUP BY u.id, u.name, u.email, u.language, u.role, u.is_active, u.created_at
            ORDER BY u.created_at DESC';

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    respond($stmt->fetchAll());
}

if ($method === 'PUT') {
    $id   = (int)($_GET['id'] ?? 0);
    $body = get_body();
    if (!$id) error('ID em falta');

    if ($id === (int)$admin['sub'] && isset($body['is_active']) && !$body['is_active']) {
        error('Não podes desactivar a tua própria conta');
    }

    $fields = []; $params = [];

    if (isset($body['role']) && in_array($body['role'], ['user','admin'])) {
        $fields[] = 'role = ?'; $params[] = $body['role'];
    }
    if (array_key_exists('is_active', $body)) {
        $fields[] = 'is_active = ?'; $params[] = $body['is_active'] ? 1 : 0;
    }
    if (!empty($body['name'])) {
        $fields[] = 'name = ?'; $params[] = trim($body['name']);
    }

    if (!$fields) error('Nenhum campo para actualizar');

    $params[] = $id;
    $db->prepare('UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
    respond(['message' => 'Utilizador actualizado']);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) error('ID em falta');
    if ($id === (int)$admin['sub']) error('Não podes eliminar a tua própria conta');

    $db->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
    respond(['message' => 'Utilizador eliminado']);
}

error('Método não suportado', 405);
