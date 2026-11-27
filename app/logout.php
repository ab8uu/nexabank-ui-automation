<?php
/* logout.php -- end the session and return to login. */
require_once __DIR__ . '/includes/auth.php';
logout();
header('Location: index.php');
exit;
