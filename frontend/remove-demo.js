import fs from 'fs';
import path from 'path';

function removeDemo(file) {
    let c = fs.readFileSync(file, 'utf8');
    
    // Replace the baseConversations array content with just []
    const startIdx = c.indexOf('const baseConversations: ChatConversation[] = [');
    if (startIdx !== -1) {
        let endIdx = startIdx;
        let brackets = 0;
        let started = false;
        
        for (let i = startIdx; i < c.length; i++) {
            if (c[i] === '[') {
                brackets++;
                started = true;
            }
            if (c[i] === ']') {
                brackets--;
            }
            if (started && brackets === 0) {
                endIdx = i + 1; // include the closing bracket
                
                // if there is a semicolon right after, include it
                if (c[endIdx] === ';') {
                    endIdx++;
                }
                break;
            }
        }
        
        const replaceString = c.substring(startIdx, endIdx);
        c = c.replace(replaceString, 'const baseConversations: ChatConversation[] = [];');
        fs.writeFileSync(file, c);
        console.log('Removed demo chats from', file);
    }
}

removeDemo('src/pages/ArtisanDashboard.tsx');
removeDemo('src/pages/BuyerMarketplace.tsx');
