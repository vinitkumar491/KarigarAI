import fs from 'fs';
import path from 'path';

const srcDir = path.join(process.cwd(), 'src');

function getImportPath(filePath) {
    const depth = filePath.replace(srcDir, '').split(path.sep).length - 2;
    if (depth <= 0) return './config';
    return '../'.repeat(depth) + 'config';
}

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            if (fullPath.endsWith('config.ts')) continue;
            
            let content = fs.readFileSync(fullPath, 'utf8');
            let originalContent = content;

            // Replace exact localhost string
            content = content.replace(/'http:\/\/localhost:3000\/api/g, '`${API_BASE_URL}/api');
            content = content.replace(/`http:\/\/localhost:3000\/api/g, '`${API_BASE_URL}/api');
            content = content.replace(/'http:\/\/localhost:3000'/g, 'API_BASE_URL');

            // Replace relative fetch calls
            content = content.replace(/fetch\('\/api/g, 'fetch(`${API_BASE_URL}/api');
            content = content.replace(/fetch\(`\/api/g, 'fetch(`${API_BASE_URL}/api');

            if (content !== originalContent) {
                if (!content.includes('API_BASE_URL')) {
                    const importPath = getImportPath(fullPath);
                    content = `import { API_BASE_URL } from '${importPath}';\n` + content;
                } else if (!content.includes('import { API_BASE_URL }')) {
                     const importPath = getImportPath(fullPath);
                     content = `import { API_BASE_URL } from '${importPath}';\n` + content;
                }
                
                fs.writeFileSync(fullPath, content);
                console.log('Updated: ' + fullPath);
            }
        }
    }
}

processDir(srcDir);
