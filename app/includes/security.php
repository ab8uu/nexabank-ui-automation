<?php
/* includes/security.php -- output encoding and CSRF protection helpers. */
require_once __DIR__ . '/../config.php';

/* HTML-encode untrusted data before printing it (prevents XSS). */
function e($value) {
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function csrf_token() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrf_field() {
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

/* Reject state-changing requests that do not carry the session's token. */
function csrf_verify() {
    $expected = $_SESSION['csrf_token'] ?? '';
    $sent     = $_POST['csrf_token'] ?? '';
    if ($expected === '' || !is_string($sent) || $sent === '' || !hash_equals($expected, $sent)) {
        http_response_code(403);
        die('403 Forbidden: CSRF token missing or invalid.');
    }
}
