// Starts the NexaBank app with PHP's built-in web server.
// Works with any PHP install: if pdo_mysql isn't enabled for the CLI (e.g.
// MAMP on Windows), it is loaded from PHP's own ext/ folder automatically.
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const php = process.env.PHP_BIN || 'php';
const host = process.env.APP_HOST || '127.0.0.1';
const port = process.env.APP_PORT || '8080';

const modules = execFileSync(php, ['-m'], { encoding: 'utf8' });
const args = [];
if (!/pdo_mysql/i.test(modules)) {
  const extDir = path.join(path.dirname(execFileSync(php, ['-r', 'echo PHP_BINARY;'], { encoding: 'utf8' })), 'ext');
  args.push('-d', `extension_dir=${extDir}`, '-d', 'extension=pdo_mysql');
}
args.push('-S', `${host}:${port}`, '-t', path.join(__dirname, '..', 'app'));

console.log(`NexaBank running at http://${host}:${port}  (Ctrl+C to stop)`);
spawn(php, args, { stdio: 'inherit' }).on('exit', (code) => process.exit(code ?? 0));
