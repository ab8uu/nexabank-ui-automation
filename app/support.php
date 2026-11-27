<?php
/* support.php -- customers send support messages to staff (CSRF-protected). */
require_once __DIR__ . '/includes/layout.php';
require_login();

$user = current_user();
$flash = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verify();
    $subject = trim($_POST['subject'] ?? '');
    $body = trim($_POST['body'] ?? '');
    if (!in_array($subject, ['Card', 'Account', 'Transfer', 'Other'], true)) {
        $error = 'Please choose a subject.';
    } elseif ($body === '') {
        $error = 'Message cannot be empty.';
    } elseif (mb_strlen($body) > 1000) {
        $error = 'Message must be 1000 characters or fewer.';
    } else {
        db_prepared('INSERT INTO messages (user_id, author_name, subject, body) VALUES (?,?,?,?)',
                    [$user['id'], $user['full_name'], $subject, $body]);
        $flash = 'Message sent to support.';
    }
}

$mine = db_prepared('SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC, id DESC', [$user['id']])->fetchAll();

render_header('Support');
?>
<div class="card" style="max-width:560px;">
  <h1>Contact support</h1>
  <?php if ($flash): ?><div class="flash ok" data-testid="flash-success"><?= e($flash) ?></div><?php endif; ?>
  <?php if ($error): ?><div class="flash err" data-testid="flash-error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" action="support.php" data-testid="support-form" novalidate>
    <?= csrf_field() ?>
    <label for="subject">Subject</label>
    <select id="subject" name="subject" data-testid="support-subject">
      <option value="">-- choose --</option>
      <?php foreach (['Card', 'Account', 'Transfer', 'Other'] as $s): ?><option value="<?= $s ?>"><?= $s ?></option><?php endforeach; ?>
    </select>
    <label for="body">Your message</label>
    <textarea id="body" name="body" rows="4" placeholder="How can we help?" data-testid="support-body"></textarea>
    <div style="margin-top:14px;"><button type="submit" data-testid="support-submit">Send</button></div>
  </form>
</div>

<div class="card" style="max-width:560px;">
  <h2>Your previous messages</h2>
  <?php if (!$mine): ?>
    <p class="muted" data-testid="support-none">No messages yet.</p>
  <?php else: foreach ($mine as $m): ?>
    <div style="border-bottom:1px solid #eef1f7;padding:8px 0;" data-testid="support-message">
      <div class="muted"><?= e($m['created_at']) ?> · <span data-testid="support-message-subject"><?= e($m['subject']) ?></span></div>
      <div data-testid="support-message-body"><?= e($m['body']) ?></div>
    </div>
  <?php endforeach; endif; ?>
</div>
<?php render_footer(); ?>
