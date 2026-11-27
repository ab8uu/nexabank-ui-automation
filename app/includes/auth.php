<?php
/* includes/auth.php
 * Session helpers: who is logged in, and gatekeeping for protected pages.
 */
require_once __DIR__ . '/../db.php';

function current_user() {
    if (empty($_SESSION['user_id'])) return null;
    static $u = null;
    if ($u === null) {
        $stmt = db_prepared('SELECT * FROM users WHERE id = ?', [$_SESSION['user_id']]);
        $u = $stmt->fetch() ?: null;
    }
    return $u;
}

function require_login() {
    if (empty($_SESSION['user_id'])) {
        header('Location: index.php');
        exit;
    }
}

function current_account() {
    $u = current_user();
    if (!$u) return null;
    $stmt = db_prepared('SELECT * FROM accounts WHERE user_id = ?', [$u['id']]);
    return $stmt->fetch() ?: null;
}

function logout() {
    $_SESSION = [];
    session_destroy();
}
