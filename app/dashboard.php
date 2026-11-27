<?php
/* dashboard.php -- account overview: balance + recent transactions. */
require_once __DIR__ . '/includes/layout.php';
require_login();

$user = current_user();
$acct = current_account();
$txns = db_prepared(
    'SELECT description, amount, type, created_at FROM transactions WHERE account_id = ? ORDER BY created_at DESC, id DESC',
    [$acct['id']]
)->fetchAll();

render_header('Dashboard');
?>
<div class="card">
  <div id="welcome" class="muted" data-testid="welcome-message"></div>
  <h1 data-testid="dashboard-heading">Hello, <?= e($user['full_name']) ?></h1>
  <p class="muted">Account <span data-testid="account-number"><?= e($acct['account_number']) ?></span></p>
  <div class="balance" data-testid="account-balance">$<?= number_format($acct['balance'], 2) ?></div>
</div>

<div class="card">
  <h2>Recent transactions</h2>
  <table data-testid="transactions-table">
    <tr><th>Date</th><th>Description</th><th>Type</th><th style="text-align:right;">Amount</th></tr>
    <?php foreach ($txns as $t): ?>
      <tr data-testid="transaction-row">
        <td><?= e($t['created_at']) ?></td>
        <td><?= e($t['description']) ?></td>
        <td><?= e($t['type']) ?></td>
        <td style="text-align:right;"><?= $t['type'] === 'debit' ? '-' : '+' ?>$<?= number_format($t['amount'], 2) ?></td>
      </tr>
    <?php endforeach; ?>
  </table>
</div>

<script>
  // Greeting can be customised via the URL fragment; rendered as plain text.
  document.getElementById("welcome").textContent =
    decodeURIComponent(location.hash.slice(1)) || "Welcome back to NexaBank.";
</script>
<?php render_footer(); ?>
