import json, sys
p = sys.argv[1]
m = json.load(open(p, encoding='utf-8'))
m['id'] = './'
m['start_url'] = './'
m['scope'] = './'
json.dump(m, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('manifest fixed')
