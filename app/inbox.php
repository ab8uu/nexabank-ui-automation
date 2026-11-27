<?php
/* inbox.php -- admin-only view of all customer support messages. */
require_once __DIR__ . '/includes/layout.php';
require_login();

$user = current_user();
if ($user['role'] !== 'admin') {
    http_response_code(403);
    render_header('Forbidden');
    echo '<div class="card"><h1 data-testid="forbidden-heading">403</h1><p class="muted">Admins only.</p></div>';
    render_footer();
    exit;
}

$all = db_prepared(
    'SELECT m.*, u.username FROM messages m JOIN users u ON u.id = m.user_id ORDER BY m.created_at DESC, m.id DESC'
)->fetchAll();

render_header('Admin Inbox');
?>
<div class="card">
  <h1 data-testid="inbox-heading">Support inbox</h1>
  <p class="muted">All customer messages.</p>
  <table data-testid="inbox-table">
    <tr><th>Date</th><th>From</th><th>Subject</th><th>Message</th></tr>
    <?php foreach ($all as $m): ?>
      <tr data-testid="inbox-row">
        <td><?= e($m['created_at']) ?></td>
        <td><?= e($m['author_name']) ?> (<?= e($m['username']) ?>)</td>
        <td><?= e($m['subject']) ?></td>
        <td data-testid="inbox-body"><?= e($m['body']) ?></td>
      </tr>
    <?php endforeach; ?>
  </table>
</div>
<?php render_footer(); ?>
