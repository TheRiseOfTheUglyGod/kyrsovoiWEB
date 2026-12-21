<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-shop.php';

club_api(['GET','POST','PUT','DELETE'], static function (string $method): never {
    $user = club_require_user();
    if ($method === 'GET') {
        $all = ($_GET['all'] ?? '') === '1';
        if ($all) club_require_admin();
        club_json_response(club_orders($all ? null : $user['id']));
    }
    if ($method === 'POST') club_json_response(club_checkout($user['id']), 201);
    club_require_admin();
    $id = club_query_id();
    if ($method === 'DELETE') {
        if (!club_query('DELETE FROM orders WHERE id=?', [$id])->rowCount()) {
            throw new ClubApiError(404, 'Заказ не найден');
        }
        club_json_response(['id' => $id]);
    }
    $status = club_json_input()['status'] ?? null;
    if (!in_array($status, ['new','processing','done','cancelled'], true)) {
        throw new ClubApiError(422, 'Недопустимый статус');
    }
    club_query('UPDATE orders SET status=? WHERE id=?', [$status, $id]);
    club_json_response(club_orders(null, $id)[0] ?? throw new ClubApiError(404, 'Заказ не найден'));
});
