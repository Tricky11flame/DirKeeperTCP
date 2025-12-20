import fs from 'fs';
import path from 'path';

export const detect = (event, filename, knownFiles, watchDir) => {
    const wasKnown = knownFiles.has(filename);
    const existsNow = fs.existsSync(path.join(watchDir, filename));
    if (
        filename.endsWith('.swp') ||      
        filename.endsWith('~') ||         
        filename.endsWith('.tmp') ||      
        filename === '.DS_Store' ||       
        filename.includes('.git')         
    ) {
        return null;
    }
    
    let payload = null;

    if (event === 'rename') {
      if (wasKnown && !existsNow) {
        payload = { action: 'DELETED', filename };
        knownFiles.delete(filename);
      } 
      else if (!wasKnown && existsNow) {
        payload = { action: 'CREATED', filename };
        knownFiles.add(filename);
      } 
      else if (wasKnown && existsNow) {
        payload = { action: 'CREATED', filename }; 
      }
    } 
    else if (event === 'change' && existsNow) {
      if (!wasKnown) knownFiles.add(filename);
      payload = { action: 'EDITED', filename };
    }
    
    return payload;
}

export const action = (watchDir, filename, command, data) => {
    const targetPath = path.join(watchDir, filename);
    
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    if (command.includes('DELETED')) {
        if (fs.existsSync(targetPath)) {
            fs.unlinkSync(targetPath); 
            console.log(`🗑️  Deleted: ${filename}`);
        }
        return;
    }

    if (['CREATED', 'EDITED', 'RENAMED'].some(c => command.includes(c))) {
        fs.writeFileSync(targetPath, data || "");
        console.log(`💾 Written: ${filename} (${command})`);
    }
};