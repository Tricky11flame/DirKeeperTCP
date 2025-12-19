import fs from 'fs';
import path from 'path';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const testDir = './fs-test';

// Ensure test directory exists
if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir, { recursive: true });
  console.log(`✅ Created test directory: ${testDir}\n`);
}

const question = (query) => {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
};

const commands = {
  'list': async () => {
    const files = fs.readdirSync(testDir);
    console.log('📁 Files in directory:', files.length ? files : '(empty)');
  },

  'read': async () => {
    const file = await question('Filename: ');
    const filePath = path.join(testDir, file);
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      console.log('📄 Content:\n', content);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'stats': async () => {
    const file = await question('Filename: ');
    const filePath = path.join(testDir, file);
    try {
      const stats = fs.statSync(filePath);
      console.log('📊 File Stats:', {
        size: `${stats.size} bytes`,
        isFile: stats.isFile(),
        isDir: stats.isDirectory(),
        created: stats.birthtime,
        modified: stats.mtime,
        accessed: stats.atime
      });
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'create': async () => {
    const file = await question('Filename: ');
    const content = await question('Content: ');
    const filePath = path.join(testDir, file);
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`✅ Created: ${file}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'append': async () => {
    const file = await question('Filename: ');
    const content = await question('Content to append: ');
    const filePath = path.join(testDir, file);
    try {
      fs.appendFileSync(filePath, `\n${content}`, 'utf-8');
      console.log(`✅ Appended to: ${file}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'write': async () => {
    const file = await question('Filename: ');
    const content = await question('Content: ');
    const filePath = path.join(testDir, file);
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`✅ Wrote to: ${file}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'copy': async () => {
    const src = await question('Source file: ');
    const dst = await question('Destination file: ');
    const srcPath = path.join(testDir, src);
    const dstPath = path.join(testDir, dst);
    try {
      fs.copyFileSync(srcPath, dstPath);
      console.log(`✅ Copied: ${src} → ${dst}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'rename': async () => {
    const old = await question('Old filename: ');
    const newName = await question('New filename: ');
    const oldPath = path.join(testDir, old);
    const newPath = path.join(testDir, newName);
    try {
      fs.renameSync(oldPath, newPath);
      console.log(`✅ Renamed: ${old} → ${newName}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'delete': async () => {
    const file = await question('Filename: ');
    const filePath = path.join(testDir, file);
    try {
      fs.unlinkSync(filePath);
      console.log(`✅ Deleted: ${file}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'mkdir': async () => {
    const dir = await question('Directory name: ');
    const dirPath = path.join(testDir, dir);
    try {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`✅ Created directory: ${dir}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'rmdir': async () => {
    const dir = await question('Directory name: ');
    const dirPath = path.join(testDir, dir);
    try {
      fs.rmdirSync(dirPath);
      console.log(`✅ Removed directory: ${dir}`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'watch': async () => {
    const file = await question('Filename to watch: ');
    const filePath = path.join(testDir, file);
    try {
      const watcher = fs.watch(filePath, (event, filename) => {
        console.log(`🔔 ${event.toUpperCase()}: ${filename}`);
      });
      console.log(`👁️  Watching ${file}... (Ctrl+C to stop watching)`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'exists': async () => {
    const file = await question('Filename: ');
    const filePath = path.join(testDir, file);
    const exists = fs.existsSync(filePath);
    console.log(`📍 ${file} exists: ${exists ? '✅ Yes' : '❌ No'}`);
  },

  'size': async () => {
    const file = await question('Filename: ');
    const filePath = path.join(testDir, file);
    try {
      const stats = fs.statSync(filePath);
      console.log(`📏 Size: ${stats.size} bytes`);
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  },

  'help': async () => {
    console.log('\n📖 Available Commands:');
    console.log('  list         - List all files');
    console.log('  read         - Read file content');
    console.log('  stats        - Show file stats');
    console.log('  create       - Create new file');
    console.log('  write        - Write to file');
    console.log('  append       - Append to file');
    console.log('  copy         - Copy file');
    console.log('  rename       - Rename file');
    console.log('  delete       - Delete file');
    console.log('  mkdir        - Create directory');
    console.log('  rmdir        - Remove directory');
    console.log('  exists       - Check if file exists');
    console.log('  size         - Get file size');
    console.log('  watch        - Watch file changes');
    console.log('  clear        - Clear screen');
    console.log('  exit         - Exit program\n');
  }
};

async function showMenu() {
  console.log('\n🎯 fs Module Playground');
  console.log('Type "help" for commands or "exit" to quit');
  
  const input = await question('> ');
  const cmd = input.trim().toLowerCase();

  if (cmd === 'exit') {
    console.log('👋 Goodbye!');
    rl.close();
    process.exit(0);
  }
  
  if (cmd === 'clear') {
    console.clear();
    await showMenu();
    return;
  }

  if (commands[cmd]) {
    await commands[cmd]();
  } else if (cmd === 'help' || cmd === '?') {
    await commands.help();
  } else if (cmd) {
    console.log(`❌ Unknown command: ${cmd}`);
  }

  await showMenu();
}

console.log(`🎮 fs Module Playground - Testing in: ${path.resolve(testDir)}`);
await commands.help();
await showMenu();
