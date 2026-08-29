import fs from 'fs';

function removeDemo(file) {
    let c = fs.readFileSync(file, 'utf8');
    
    const startPattern = 'const baseConversations: ChatConversation[] = [';
    const startIdx = c.indexOf(startPattern);
    
    if (startIdx !== -1) {
        let endIdx = -1;
        let brackets = 0;
        
        for (let i = startIdx + startPattern.length - 1; i < c.length; i++) {
            if (c[i] === '[') brackets++;
            if (c[i] === ']') brackets--;
            
            if (brackets === 0) {
                endIdx = i;
                break;
            }
        }
        
        if (endIdx !== -1) {
            let replaceEnd = endIdx + 1;
            if (c[replaceEnd] === ';') replaceEnd++;
            
            const toReplace = c.substring(startIdx, replaceEnd);
            c = c.replace(toReplace, 'const baseConversations: ChatConversation[] = [];');
            fs.writeFileSync(file, c);
            console.log('Fixed', file);
        }
    }
}

removeDemo('src/pages/ArtisanDashboard.tsx');
removeDemo('src/pages/BuyerMarketplace.tsx');
