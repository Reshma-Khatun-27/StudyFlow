import re

with open('js/app.js', 'r', encoding='utf-8') as f:
    app_js = f.read()

with open('js/storage.js', 'r', encoding='utf-8') as f:
    storage_js = f.read()

# Collect declared functions in app.js
declared_app = set(re.findall(r'function\s+([a-zA-Z0-9_$]+)\s*\(', app_js))
declared_const = set(re.findall(r'(?:const|let|var)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:function|\([^)]*\)\s*=>)', app_js))
declared_storage = set(re.findall(r'function\s+([a-zA-Z0-9_$]+)\s*\(', storage_js))

all_declared = declared_app | declared_const | declared_storage

# Common built-in browser / JS globals
browser_builtins = {
    'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'encodeURIComponent', 'decodeURIComponent',
    'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'alert', 'confirm', 'prompt',
    'fetch', 'Boolean', 'Number', 'String', 'Array', 'Object', 'Function', 'RegExp', 'Date',
    'Math', 'JSON', 'Error', 'TypeError', 'RangeError', 'Set', 'Map', 'WeakSet', 'WeakMap',
    'Promise', 'Symbol', 'Event', 'CustomEvent', 'AudioContext', 'webkitAudioContext',
    'requestAnimationFrame', 'cancelAnimationFrame', 'btoa', 'atob',
    'cdp', 'js_eval', 'assert'
}

# Find all direct function calls foo(...) not preceded by a dot
calls = set(re.findall(r'(?<![.\w$])([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(', app_js))

potential_missing = []
for c in sorted(calls):
    if c not in all_declared and c not in browser_builtins:
        potential_missing.append(c)

print(f"Total direct function calls in app.js: {len(calls)}")
print(f"Potential undefined calls ({len(potential_missing)}):")
for p in potential_missing:
    print(f"  - {p}")
