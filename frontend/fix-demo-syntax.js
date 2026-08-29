import fs from 'fs';

function fix(file) {
    let c = fs.readFileSync(file, 'utf8');
    
    // Find the buggy line
    c = c.replace('const baseConversations: ChatConversation[] = []; = [', 'const baseConversations: ChatConversation[] = []; /*');
    
    // Find the end of the block
    const endIdx = c.indexOf('];', c.indexOf('const baseConversations: ChatConversation[] = []; /*'));
    
    if (endIdx !== -1) {
        c = c.substring(0, endIdx + 2) + '*/\n' + c.substring(endIdx + 2);
    }
    
    fs.writeFileSync(file, c);
}

fix('src/pages/ArtisanDashboard.tsx');
fix('src/pages/BuyerMarketplace.tsx');
