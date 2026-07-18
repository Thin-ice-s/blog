const fs = require('fs');
const path = 'D:\\测试\\blog\\db\\init.js';
let content = fs.readFileSync(path, 'utf-8');

// Find the duplicated CREATE TABLE for balance_point_logs
// The error shows: ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ) ENGINE=InnoDB 
// Let's find the text around "CHARSET=utf8mb4 ) ENGINE=InnoDB"
const idx = content.indexOf("utf8mb4 ) ENGINE=InnoDB");
if (idx >= 0) {
    console.log("Found at index", idx);
    console.log("Context:", content.substring(Math.max(0, idx - 30), idx + 80));
    
    // Extract from the start of the table query to the first );
    // Find the start of this CREATE TABLE
    const startIdx = content.lastIndexOf("CREATE TABLE IF NOT EXISTS", idx);
    const endIdx = content.indexOf(");", idx) + 2;
    console.log("\nFull stmt:");
    console.log(content.substring(startIdx, endIdx));
} else {
    console.log("utf8mb4 ) ENGINE not found");
    
    // Try alternative - search around balance_point_logs
    const bplIdx = content.indexOf("point_logs");
    if (bplIdx >= 0) {
        console.log("point_logs found at", bplIdx);
        const from = content.lastIndexOf("CREATE", bplIdx);
        const to = content.indexOf(");", bplIdx) + 2;
        console.log(content.substring(from, to));
    }
}
