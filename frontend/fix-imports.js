import fs from 'fs';
import path from 'path';

function fix(dir) {
    for (const f of fs.readdirSync(dir)) {
        const p = path.join(dir, f);
        if (fs.statSync(p).isDirectory()) fix(p);
        else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
            const c = fs.readFileSync(p, 'utf8');
            const bad = "import {\r\nimport { API_BASE_URL } from '../config';";
            const bad2 = "import {\nimport { API_BASE_URL } from '../config';";
            const good = "import { API_BASE_URL } from '../config';\nimport {";
            
            if (c.includes(bad)) {
                fs.writeFileSync(p, c.replace(bad, good));
                console.log('Fixed', p);
            } else if (c.includes(bad2)) {
                fs.writeFileSync(p, c.replace(bad2, good));
                console.log('Fixed', p);
            }
            
            const bad3 = "import {\r\nimport { API_BASE_URL } from './config';";
            const bad4 = "import {\nimport { API_BASE_URL } from './config';";
            const good2 = "import { API_BASE_URL } from './config';\nimport {";
            
            let c2 = fs.readFileSync(p, 'utf8');
            if (c2.includes(bad3)) {
                fs.writeFileSync(p, c2.replace(bad3, good2));
                console.log('Fixed', p);
            } else if (c2.includes(bad4)) {
                fs.writeFileSync(p, c2.replace(bad4, good2));
                console.log('Fixed', p);
            }
        }
    }
}
fix('src');
