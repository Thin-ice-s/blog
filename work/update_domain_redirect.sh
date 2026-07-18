#!/usr/bin/env bash
set -euo pipefail

python3 - <<'PY'
from pathlib import Path

path = Path('/www/server/panel/vhost/nginx/85.137.244.35.conf')
text = path.read_text(encoding='utf-8')
needle = '    server_name sudocg.top www.sudocg.top 85.137.244.35;\n    if ($host ~* ^(sudocg\\.top|www\\.sudocg\\.top)$) {\n        return 301 https://$host$request_uri;\n    }\n'
insert = '    server_name sudocg.top www.sudocg.top 85.137.244.35;\n    if ($scheme = http) {\n        return 301 https://$host$request_uri;\n    }\n'

if needle not in text:
    raise SystemExit('needle not found')

text = text.replace(needle, insert, 1)

path.write_text(text, encoding='utf-8')
PY

nginx -t
nginx -s reload
