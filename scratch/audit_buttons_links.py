import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

with open('js/app.js', 'r', encoding='utf-8') as f:
    app_js = f.read()

# Find all buttons
button_matches = re.findall(r'<button\b[^>]*>', html)
print(f"Total <button> elements: {len(button_matches)}")

# Check button IDs
buttons_with_id = re.findall(r'<button\b[^>]*\bid=["\']([^"\']+)["\']', html)
print(f"Buttons with id: {len(buttons_with_id)}")

# Check for listeners in app.js
unhandled_buttons = []
for btn_id in buttons_with_id:
    if btn_id not in app_js:
        unhandled_buttons.append(btn_id)

print(f"Buttons with ID not mentioned in app.js ({len(unhandled_buttons)}):")
for b in unhandled_buttons:
    print(f"  - {b}")

# Check all href links
links = re.findall(r'<a\b[^>]*\bhref=["\']([^"\']+)["\']', html)
print(f"\nTotal <a> elements: {len(links)}")
hrefs = set(links)
print("Hrefs found:")
for h in sorted(hrefs):
    print(f"  - {h}")
