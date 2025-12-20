import fs from 'fs';
import path from 'path';

const testDir = './fs-test';

if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir, { recursive: true });
  console.log(`✅ Created test directory: ${testDir}\n`);
}

console.log(`👁️  File System Watcher - Monitoring: ${path.resolve(testDir)}`);
console.log('━'.repeat(60));
console.log('Watching for file changes... (Ctrl+C to stop)\n');

const watcher = fs.watch(testDir, { recursive: true, persistent: true }, (event, filename) => {
  if (filename) {
    const fullPath = path.join(testDir, filename);
    const timestamp = new Date().toISOString().slice(11, 19);
    const exists = fs.existsSync(fullPath);
    
    if (event === 'rename') {
      const action = exists ? '✨ CREATED' : '🗑️  DELETED';
      console.log(`[${timestamp}] ${action} → ${filename}`);
    } else if (event === 'change') {
      console.log(`[${timestamp}] 📝 MODIFIED → ${filename}`);
    }
  }
});

watcher.on('error', (err) => {
  console.error('❌ Watcher error:', err.message);
});

process.on('SIGINT', () => {
  console.log('\n\n🛑 Stopping watcher...');
  watcher.close();
  process.exit(0);
});
