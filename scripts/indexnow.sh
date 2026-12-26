#!/bin/bash
# Tells Bing, Yandex and the other IndexNow engines that every page of the live sitemap changed. Run it after a deploy.
cd "$(dirname "$0")/.." || exit 1
key=$(basename "$(ls [0-9a-f]*.txt | grep -E '^[0-9a-f]{32}\.txt$')" .txt)
urls=$(curl -4 -s https://alberyt.xyz/sitemap.xml | grep -oP '(?<=<loc>)[^<]+' | jq -R . | jq -s .)
curl -4 -s -w '%{http_code}\n' -H 'Content-Type: application/json; charset=utf-8' https://api.indexnow.org/indexnow \
  -d "{\"host\":\"alberyt.xyz\",\"key\":\"$key\",\"keyLocation\":\"https://alberyt.xyz/$key.txt\",\"urlList\":$urls}"
