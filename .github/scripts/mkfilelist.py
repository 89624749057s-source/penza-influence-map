import re, sys, os
src = sys.argv[1]  # путь к скачанному sw.js
out = sys.argv[2]
sw = open(src, encoding='utf-8').read()
items = [m[2:] for m in re.findall(r'"(\./[^"]+)"', sw)]
items = sorted(set(items))
if 'sw.js' not in items:
    items.append('sw.js')
with open(out, 'w', encoding='utf-8') as f:
    f.write('\n'.join(items) + '\n')
print('files:', len(items))
