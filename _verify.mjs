import { chromium } from 'playwright';
import { readFileSync } from 'fs';

const cookieStr = readFileSync('D:\\测试\\blog\\admin.cookies', 'utf8');

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Parse cookie
  const lines = cookieStr.split('\n').filter(l => l && !l.startsWith('#'));
  for (const line of lines) {
    const parts = line.split('\t');
    if (parts.length >= 7) {
      await page.setCookie({
        name: parts[5],
        value: parts[6],
        domain: parts[0].replace('HttpOnly_', ''),
        path: parts[2],
        httpOnly: true,
      });
    }
  }
  
  // Test old admin pages
  const oldPages = [
    '/admin',
    '/admin/users', 
    '/admin/posts',
    '/admin/categories',
    '/admin/promo',
    '/admin/redeem-codes',
    '/admin/ads',
    '/admin/payments',
    '/admin/settings',
  ];
  
  for (const path of oldPages) {
    try {
      await page.goto('http://localhost:3000' + path, { timeout: 10000, waitUntil: 'networkidle' });
      const title = await page.title();
      const html = await page.content();
      console.log(path + ' -> ' + title + ' (' + html.length + ' bytes)');
      
      // Check for error indicators
      if (html.includes('错误') || html.includes('Error') || html.includes('失败')) {
        console.log('  WARNING: Page may have errors!');
      }
    } catch (e) {
      console.log(path + ' -> ERROR: ' + e.message);
    }
  }
  
  // Test new React admin
  try {
    await page.goto('http://localhost:3000/admin/app', { timeout: 10000, waitUntil: 'networkidle' });
    const title = await page.title();
    const html = await page.content();
    console.log('/admin/app -> ' + title + ' (' + html.length + ' bytes)');
    
    // Check if app loaded
    if (html.includes('__APP_DATA__')) {
      console.log('  OK: __APP_DATA__ injected');
    } else {
      console.log('  WARNING: __APP_DATA__ not found');
    }
    
    // Check React root
    if (html.includes('admin-root')) {
      console.log('  OK: React root found');
    }
    
    // Check for login/error
    if (html.includes('登录') || html.includes('403')) {
      console.log('  WARNING: Admin not logged in');
    }
  } catch (e) {
    console.log('/admin/app -> ERROR: ' + e.message);
  }
  
  await browser.close();
}

main().catch(e => { console.error(e); process.exit(1); });
