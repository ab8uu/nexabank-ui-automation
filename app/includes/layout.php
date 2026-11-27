<?php
/* includes/layout.php -- shared page chrome (header/nav/footer) + styles. */
require_once __DIR__ . '/security.php';
require_once __DIR__ . '/auth.php';

function render_header($title = 'NexaBank') {
    $u = current_user();
    ?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title) ?> — NexaBank</title>
<style>
  :root { --brand:#0b3d91; --bg:#f4f6fb; --card:#fff; --ink:#1a2233; --muted:#5b6678; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--ink); }
  header.topnav { background:var(--brand); color:#fff; padding:14px 22px; display:flex; align-items:center; gap:22px; flex-wrap:wrap; }
  header.topnav .logo { font-size:20px; font-weight:800; }
  header.topnav a { color:#dfe7ff; text-decoration:none; font-size:14px; }
  header.topnav a:hover { color:#fff; }
  header.topnav .spacer { flex:1; }
  .wrap { max-width:960px; margin:26px auto; padding:0 18px; }
  .card { background:var(--card); border-radius:12px; padding:22px; box-shadow:0 1px 4px rgba(16,30,70,.08); margin-bottom:20px; }
  h1,h2 { margin-top:0; }
  label { display:block; font-size:13px; color:var(--muted); margin:10px 0 4px; }
  input[type=text],input[type=password],input[type=email],input[type=number],textarea,select {
    width:100%; padding:10px; border:1px solid #cfd6e4; border-radius:8px; font-size:14px; }
  button,.btn { background:var(--brand); color:#fff; border:0; padding:10px 18px; border-radius:8px; font-size:14px; cursor:pointer; text-decoration:none; display:inline-block; }
  button:hover { background:#092f6f; }
  table { width:100%; border-collapse:collapse; font-size:14px; }
  th,td { text-align:left; padding:9px 8px; border-bottom:1px solid #eef1f7; }
  th { color:var(--muted); font-weight:600; }
  .muted { color:var(--muted); font-size:13px; }
  .balance { font-size:30px; font-weight:800; color:var(--brand); }
  .flash { padding:10px 12px; border-radius:8px; margin-bottom:14px; font-size:14px; }
  .flash.ok { background:#e6f6ec; color:#0a7d33; }
  .flash.err { background:#fdeaea; color:#b00020; }
</style>
</head>
<body>
<header class="topnav">
  <span class="logo" data-testid="logo">🏦 NexaBank</span>
  <?php if ($u): ?>
    <a href="dashboard.php" data-testid="nav-dashboard">Dashboard</a>
    <a href="transfer.php" data-testid="nav-transfer">Transfer</a>
    <a href="search.php" data-testid="nav-search">Search</a>
    <a href="support.php" data-testid="nav-support">Support</a>
    <?php if ($u['role'] === 'admin'): ?><a href="inbox.php" data-testid="nav-inbox">Admin Inbox</a><?php endif; ?>
    <span class="spacer"></span>
    <span style="font-size:14px;" data-testid="nav-greeting">Hi, <?= e($u['full_name']) ?></span>
    <a href="logout.php" data-testid="nav-logout">Logout</a>
  <?php else: ?>
    <span class="spacer"></span>
    <a href="index.php" data-testid="nav-login">Login</a>
    <a href="register.php" data-testid="nav-register">Register</a>
  <?php endif; ?>
</header>
<div class="wrap">
<?php
}

function render_footer() {
    echo "</div></body></html>";
}
