<?php
/* index.php -- login page. Parameterized lookup + bcrypt password_verify(). */
require_once __DIR__ . '/includes/layout.php';

if (current_user()) { header('Location: dashboard.php'); exit; }

$error = '';
$username = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $p = $_POST['password'] ?? '';
    if ($username === '' || $p === '') {
        $error = 'Username and password are required.';
    } else {
        $row = db_prepared('SELECT * FROM users WHERE username = ?', [$username])->fetch();
        if ($row && password_verify($p, $row['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['user_id'] = $row['id'];
            header('Location: dashboard.php');
            exit;
        }
        $error = 'Invalid credentials.';
    }
}

render_header('Login');
?>
<div class="card" style="max-width:420px;margin:40px auto;">
  <h1>Sign in</h1>
  <p class="muted">Welcome back to your NexaBank account.</p>
  <?php if (isset($_GET['registered'])): ?><div class="flash ok" data-testid="flash-success">Account created. Please sign in.</div><?php endif; ?>
  <?php if ($error): ?><div class="flash err" data-testid="flash-error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" action="index.php" data-testid="login-form">
    <label for="username">Username</label>
    <input type="text" id="username" name="username" value="<?= e($username) ?>" data-testid="login-username" autofocus>
    <label for="password">Password</label>
    <input type="password" id="password" name="password" data-testid="login-password">
    <div style="margin-top:16px;"><button type="submit" data-testid="login-submit">Login</button></div>
  </form>
  <hr style="margin:18px 0;border:none;border-top:1px solid #eef1f7;">
  <p class="muted">New here? <a href="register.php" data-testid="link-register">Create an account</a></p>
  <p class="muted">Demo accounts — zara / Password123 · ali / Hunter2! · admin / Admin@2026</p>
</div>
<?php render_footer(); ?>
