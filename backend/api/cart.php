<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-shop.php';

club_api(['GET','POST','PUT','DELETE'], static function (string $method): never {
    $userId = club_require_user()['id'];
    if ($method === 'GET') club_json_response(club_cart($userId));
    $input = $method === 'DELETE' ? [] : club_json_input();
    $id = $method === 'DELETE'
        ? filter_var($_GET['productId'] ?? null, FILTER_VALIDATE_INT)
        : ($input['productId'] ?? null);
    if (!is_int($id) || $id < 1) throw new ClubApiError(422, 'Укажите товар');
    $qty = $input['quantity'] ?? null;
    if ($method !== 'DELETE' && (!is_int($qty) || $qty < 1 || $qty > 99)) {
        throw new ClubApiError(422, 'Количество от 1 до 99');
    }
    club_json_response(club_transaction(static function () use ($method, $userId, $id, $qty): array {
        if ($method === 'POST') {
            if (!club_query('SELECT id FROM products WHERE id=?', [$id])->fetchColumn()) {
                throw new ClubApiError(404, 'Товар не найден');
            }
            $stmt = club_query('INSERT INTO cart_items(user_id, product_id, quantity) VALUES (?,?,?)
                ON CONFLICT(user_id, product_id) DO UPDATE SET quantity=quantity+excluded.quantity
                WHERE quantity+excluded.quantity<=99', [$userId, $id, $qty]);
            if (!$stmt->rowCount()) throw new ClubApiError(422, 'Максимум 99 единиц товара');
        } else {
            $stmt = $method === 'DELETE'
                ? club_query('DELETE FROM cart_items WHERE user_id=? AND product_id=?', [$userId, $id])
                : club_query('UPDATE cart_items SET quantity=? WHERE user_id=? AND product_id=?', [$qty, $userId, $id]);
            if (!$stmt->rowCount()) throw new ClubApiError(404, 'Товар отсутствует в корзине');
        }
        return club_cart($userId);
    }));
});
