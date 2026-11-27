<?php
/* config.php -- runtime configuration for NexaBank (System Under Test).
 * Every setting can be overridden with an environment variable so the same
 * code runs on a dev machine (MAMP) and inside GitHub Actions (service containers).
 */
function env($key, $default) {
    $v = getenv($key);
    return ($v === false || $v === '') ? $default : $v;
}

define('DB_HOST', env('DB_HOST', '127.0.0.1'));
define('DB_PORT', env('DB_PORT', '3306'));
define('DB_NAME', env('DB_NAME', 'nexabank_st'));
define('DB_USER', env('DB_USER', 'root'));
define('DB_PASS', env('DB_PASS', 'root'));

// Hardened session cookie: JS cannot read it, and it is not sent cross-site.
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict']);
session_start();
