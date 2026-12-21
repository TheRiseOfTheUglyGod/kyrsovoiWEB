<?php
declare(strict_types=1);
require_once __DIR__ . '/club-auth.php';

// Сначала резервируем запись, чтобы два запроса не оформили одну корзину.
function club_transaction(callable $work): array
{
    $pdo = club_pdo();
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        $result = $work();
        $pdo->exec('COMMIT');
        return $result;
    } catch (Throwable $e) {
        $pdo->exec('ROLLBACK');
        throw $e;
    }
}

function club_cart(int $userId): array
{
    $items = club_query('SELECT p.id AS productId, p.title, p.price, c.quantity,
        ROUND(p.price*c.quantity,2) AS subtotal, p.image_path AS imagePath
        FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=? ORDER BY c.id',
        [$userId])->fetchAll(PDO::FETCH_ASSOC);
    return ['items' => $items, 'total' => round(array_sum(array_column($items, 'subtotal')), 2)];
}

// Загружаем заказы и позиции одним запросом, сохраняя порядок строк.
function club_orders(?int $owner, ?int $id = null): array
{
    $sql = 'SELECT o.id, o.status, o.created_at AS createdAt, o.total, u.login,
        i.product_id AS productId, i.title, i.price, i.quantity, ROUND(i.price*i.quantity,2) AS subtotal
        FROM orders o JOIN users u ON o.user_id=u.id JOIN order_items i ON i.order_id=o.id';
    $params = [];
    if ($id !== null) {
        $sql .= ' WHERE o.id=?';
        $params[] = $id;
    } elseif ($owner !== null) {
        $sql .= ' WHERE o.user_id=?';
        $params[] = $owner;
    }
    $orders = [];
    foreach (club_query($sql . ' ORDER BY o.id DESC, i.id', $params) as $row) {
        $key = $row['id'];
        if (!isset($orders[$key])) {
            $orders[$key] = ['id' => $key, 'status' => $row['status'], 'createdAt' => $row['createdAt'],
                'total' => $row['total'], 'items' => []];
            if ($owner === null) $orders[$key]['login'] = $row['login'];
        }
        $orders[$key]['items'][] = array_intersect_key($row, array_flip(['productId','title','price','quantity','subtotal']));
    }
    return array_values($orders);
}

function club_checkout(int $userId): array
{
    return club_transaction(static function () use ($userId): array {
        $cart = club_cart($userId);
        if (!$cart['items']) throw new ClubApiError(422, 'Корзина пуста');
        club_query("INSERT INTO orders(user_id,status,total,created_at) VALUES (?,'new',?,?)",
            [$userId, $cart['total'], date('c')]);
        $id = (int) club_pdo()->lastInsertId();
        // Цена и название останутся в истории даже после удаления товара.
        club_query('INSERT INTO order_items(order_id,product_id,title,price,quantity)
            SELECT ?, p.id, p.title, p.price, c.quantity FROM cart_items c
            JOIN products p ON p.id=c.product_id WHERE c.user_id=? ORDER BY c.id', [$id, $userId]);
        club_query('DELETE FROM cart_items WHERE user_id=?', [$userId]);
        return club_orders($userId, $id)[0];
    });
}
