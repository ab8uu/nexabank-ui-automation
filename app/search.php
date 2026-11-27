<?php
/* search.php -- search your own transactions by description, optionally by type. */
require_once __DIR__ . '/includes/layout.php';
require_login();

$acct = current_account();
$q = trim($_GET['q'] ?? '');
$type = $_GET['type'] ?? 'all';
if (!in_array($type, ['all', 'credit', 'debit'], true)) $type = 'all';
$rows = [];

if ($q !== '') {
    $sql = 'SELECT description, type, amount, created_at FROM transactions WHERE account_id = ? AND description LIKE ?';
    $params = [(int)$acct['id'], '%' . $q . '%'];
    if ($type !== 'all') { $sql .= ' AND type = ?'; $params[] = $type; }
    $rows = db_prepared($sql . ' ORDER BY created_at DESC, id DESC', $params)->fetchAll();
}

render_header('Search');
?>
<div class="card">
  <h1>Search transactions</h1>
  <form method="get" action="search.php" data-testid="search-form">
    <label for="q">Description</label>
    <input type="text" id="q" name="q" value="<?= e($q) ?>" placeholder="e.g. salary, grocery, bill" data-testid="search-input">
    <label for="type">Type</label>
    <select id="type" name="type" data-testid="search-type">
      <?php foreach (['all' => 'All', 'credit' => 'Credit', 'debit' => 'Debit'] as $val => $label): ?>
        <option value="<?= $val ?>" <?= $type === $val ? 'selected' : '' ?>><?= $label ?></option>
      <?php endforeach; ?>
    </select>
    <div style="margin-top:12px;"><button type="submit" data-testid="search-submit">Search</button></div>
  </form>

  <?php if ($q !== ''): ?>
    <p style="margin-top:16px;" data-testid="search-summary">Showing results for: <span data-testid="search-term"><?= e($q) ?></span> (<span data-testid="search-count"><?= count($rows) ?></span>)</p>
  <?php endif; ?>

  <?php if ($rows): ?>
    <table data-testid="search-results">
      <tr><th>Description</th><th>Type</th><th>Amount</th><th>Date</th></tr>
      <?php foreach ($rows as $r): ?>
        <tr data-testid="search-result-row">
          <td data-testid="result-description"><?= e($r['description']) ?></td>
          <td data-testid="result-type"><?= e($r['type']) ?></td>
          <td>$<?= number_format($r['amount'], 2) ?></td>
          <td><?= e($r['created_at']) ?></td>
        </tr>
      <?php endforeach; ?>
    </table>
  <?php elseif ($q !== ''): ?>
    <p class="muted" data-testid="search-empty">No matching transactions.</p>
  <?php endif; ?>
</div>
<?php render_footer(); ?>
