import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const getFileHash = (filePath) => {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        return crypto.createHash('md5').update(fileBuffer).digest('hex');
    } catch (err) {
        return null; 
    }
};

const walkDir = (currentPath, rootDir, fileMap) => {
    const items = fs.readdirSync(currentPath);

    items.forEach(item => {
        const fullPath = path.join(currentPath, item);
        const relativePath = path.relative(rootDir, fullPath); 
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            walkDir(fullPath, rootDir, fileMap);
        } else {
            const hash = getFileHash(fullPath);
            if (hash) {
                fileMap[relativePath] = hash;
            }
        }
    });
};

export const generateManifest = (rootDir) => {
    const fileMap = {};
    if (fs.existsSync(rootDir)) {
        walkDir(rootDir, rootDir, fileMap);
    }
    return fileMap;
};