import re

with open('js/app.js', 'r', encoding='utf-8') as f:
    app_js = f.read()

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

app_ids = set(re.findall(r'getElementById\(["\']([^"\']+)["\']\)', app_js))
html_ids = set(re.findall(r'id=["\']([^"\']+)["\']', html))

missing_in_html = sorted([i for i in app_ids if i not in html_ids])
print(f"Total IDs referenced in app.js: {len(app_ids)}")
print(f"Total IDs declared in index.html: {len(html_ids)}")
print(f"Missing in index.html ({len(missing_in_html)}):")
for m in missing_in_html:
    print(f"  - {m}")
