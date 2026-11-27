<?php
/* register.php -- customer self-registration with server-side validation.
 * Opens a new account with a welcome bonus so new users can transact. */
require_once __DIR__ . '/includes/layout.php';

$errors = [];
$old = ['username' => '', 'full_name' => '', 'email' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verify();
    $old['username']  = trim($_POST['username'] ?? '');
    $old['full_name'] = trim($_POST['full_name'] ?? '');
    $old['email']     = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm  = $_POST['confirm_password'] ?? '';

    if (!preg_match('/^[A-Za-z0-9_]{3,20}$/', $old['username'])) {
        $errors[] = 'Username must be 3-20 letters, digits or underscores.';
    }
    if ($old['full_name'] === '') {
        $errors[] = 'Full name is required.';
    }
    if (!filter_var($old['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Enter a valid email address.';
    }
    if (strlen($password) < 8 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password)) {
        $errors[] = 'Password must be at least 8 characters and contain a letter and a digit.';
    }
    if ($password !== $confirm) {
        $errors[] = 'Passwords do not match.';
    }
    if (!$errors && db_prepared('SELECT id FROM users WHERE username = ?', [$old['username']])->fetch()) {
        $errors[] = 'Username is already taken.';
    }

    if (!$errors) {
        $pdo = db();
        $pdo->beginTransaction();
        db_prepared('INSERT INTO users (username, password_hash, full_name, email, role) VALUES (?,?,?,?,?)',
            [$old['username'], password_hash($password, PASSWORD_BCRYPT), $old['full_name'], $old['email'], 'customer']);
        $uid = (int)$pdo->lastInsertId();
        $acctNo = sprintf('NEXA-%04d-%s', $uid, strtoupper(substr($old['username'], 0, 6)));
        db_prepared('INSERT INTO accounts (user_id, account_number, balance) VALUES (?,?,?)', [$uid, $acctNo, 100.00]);
        $aid = (int)$pdo->lastInsertId();
        db_prepared('INSERT INTO transactions (account_id, description, amount, type) VALUES (?,?,?,?)',
            [$aid, 'Welcome bonus', 100.00, 'credit']);
        $pdo->commit();
        header('Location: index.php?registered=1');
        exit;
    }
}

render_header('Register');
?>
<div class="card" style="max-width:460px;margin:40px auto;">
  <h1>Create account</h1>
  <?php if ($errors): ?>
    <div class="flash err" data-testid="flash-error">
      <?php foreach ($errors as $err): ?><div data-testid="validation-error"><?= e($err) ?></div><?php endforeach; ?>
    </div>
  <?php endif; ?>
  <form method="post" action="register.php" data-testid="register-form" novalidate>
    <?= csrf_field() ?>
    <label for="reg-username">Username</label>
    <input type="text" id="reg-username" name="username" value="<?= e($old['username']) ?>" data-testid="register-username">
    <label for="reg-fullname">Full name</label>
    <input type="text" id="reg-fullname" name="full_name" value="<?= e($old['full_name']) ?>" data-testid="register-fullname">
    <label for="reg-email">Email</label>
    <input type="email" id="reg-email" name="email" value="<?= e($old['email']) ?>" data-testid="register-email">
    <label for="reg-password">Password</label>
    <input type="password" id="reg-password" name="password" data-testid="register-password">
    <label for="reg-confirm">Confirm password</label>
    <input type="password" id="reg-confirm" name="confirm_password" data-testid="register-confirm">
    <div style="margin-top:16px;"><button type="submit" data-testid="register-submit">Create account</button></div>
  </form>
</div>
<?php render_footer(); ?>
