#!/usr/bin/env bash
set -euo pipefail

HASH='$2b$10$y4qgneE3B8D7QyFNVSszD.ZHUe0k.ViZtXpTCeuceOWqEfm6lz3oW'

mysql -uroot -p123456 forum <<SQL
UPDATE users
SET password='${HASH}',
    security_answer='${HASH}'
WHERE username='admin';
SELECT username FROM users WHERE username='admin';
SQL
