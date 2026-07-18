import re

pages = {
    'Ads.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Ads.jsx',
    'Categories.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Categories.jsx',
    'Dashboard.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Dashboard.jsx',
    'Payments.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Payments.jsx',
    'Posts.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Posts.jsx',
    'Promo.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Promo.jsx',
    'RedeemCodes.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\RedeemCodes.jsx',
    'Settings.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Settings.jsx',
    'Users.jsx': 'D:\\测试\\blog\\admin-react\\src\\pages\\Users.jsx',
}

for name, path in pages.items():
    with open(path, 'r', encoding='utf-8-sig') as f:
        content = f.read()

    print(f'===== {name} =====')
    lines = len(content.split(chr(10)))
    inputs = len(re.findall(r'Input\(', content))
    selects = len(re.findall(r'Select\(', content))
    textareas = len(re.findall(r'TextArea\(', content))
    btns = len(re.findall(r'Btn\(', content))
    apis = len(set(re.findall(r'/api/[a-z0-9_/-]+', content)))

    print(f'  lines: {lines}')
    print(f'  Input: {inputs}, Select: {selects}, TextArea: {textareas}, Btn: {btns}, API calls: {apis}')
    print()

