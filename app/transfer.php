<?php
/* transfer.php -- move money between accounts (CSRF-protected). */
require_once __DIR__ . '/includes/layout.php';
require_login();

$acct = current_account();
$msg = '';
$ok = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verify();
    $to     = trim($_POST['to_account'] ?? '');
    $raw    = trim($_POST['amount'] ?? '');
    $amount = is_numeric($raw) ? round((float)$raw, 2) : 0;

    if ($to === '') {
        $msg = 'Destination account is required.';
    } elseif ($amount <= 0) {
        $msg = 'Amount must be positive.';
    } elseif ($to === $acct['account_number']) {
        $msg = 'Cannot transfer to your own account.';
    } elseif ($amount > (float)$acct['balance']) {
        $msg = 'Insufficient funds.';
    } else {
        $dest = db_prepared('SELECT * FROM accounts WHERE account_number = ?', [$to])->fetch();
        if (!$dest) {
            $msg = 'Destination account not found.';
        } else {
            $pdo = db();
            $pdo->beginTransaction();
            db_prepared('UPDATE accounts SET balance = balance - ? WHERE id = ?', [$amount, $acct['id']]);
            db_prepared('UPDATE accounts SET balance = balance + ? WHERE id = ?', [$amount, $dest['id']]);
            db_prepared('INSERT INTO transactions (account_id, description, amount, type) VALUES (?,?,?,?)',
                        [$acct['id'], 'Transfer to ' . $dest['account_number'], $amount, 'debit']);
            db_prepared('INSERT INTO transactions (account_id, description, amount, type) VALUES (?,?,?,?)',
                        [$dest['id'], 'Transfer from ' . $acct['account_number'], $amount, 'credit']);
            $pdo->commit();
            $ok = true;
            $msg = 'Transferred $' . number_format($amount, 2) . ' to ' . $dest['account_number'] . '.';
            $acct = db_prepared('SELECT * FROM accounts WHERE id = ?', [$acct['id']])->fetch();
        }
    }
}

render_header('Transfer');
?>
<div class="card" style="max-width:480px;">
  <h1>Transfer funds</h1>
  <p class="muted">From <?= e($acct['account_number']) ?> — balance <span data-testid="transfer-balance">$<?= number_format($acct['balance'], 2) ?></span></p>
  <?php if ($msg): ?><div class="flash <?= $ok ? 'ok' : 'err' ?>" data-testid="<?= $ok ? 'flash-success' : 'flash-error' ?>"><?= e($msg) ?></div><?php endif; ?>
  <form method="post" action="transfer.php" data-testid="transfer-form" novalidate>
    <?= csrf_field() ?>
    <label for="to_account">Destination account number</label>
    <input type="text" id="to_account" name="to_account" placeholder="e.g. NEXA-0002-ALI" data-testid="transfer-to">
    <label for="amount">Amount</label>
    <input type="text" inputmode="decimal" id="amount" name="amount" data-testid="transfer-amount">
    <div style="margin-top:16px;"><button type="submit" data-testid="transfer-submit">Send money</button></div>
  </form>
</div>
<?php render_footer(); ?>
