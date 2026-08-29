import fs from 'fs';
import path from 'path';

const srcDir = path.join(process.cwd(), 'src');

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let originalContent = content;

            // Fix `fetch(\`${API_BASE_URL}/api/...',` to `fetch(\`${API_BASE_URL}/api/...\`, `
            // Regex to find `fetch(`${API_BASE_URL}/api/...',`
            content = content.replace(/fetch\(`\$\{API_BASE_URL\}\/api\/(.*?)',/g, 'fetch(`${API_BASE_URL}/api/$1\`,');
            
            // Fix `fetch(`${API_BASE_URL}/api/...');` to `fetch(`${API_BASE_URL}/api/...`);`
            content = content.replace(/fetch\(`\$\{API_BASE_URL\}\/api\/(.*?)'\)/g, 'fetch(`${API_BASE_URL}/api/$1\`)');

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content);
                console.log('Fixed syntax error in: ' + fullPath);
            }
        }
    }
}

processDir(srcDir);
