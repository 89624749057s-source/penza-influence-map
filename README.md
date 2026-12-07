# Карта влияния Пензенской области (PWA)

Статическая сборка карты влияния Пензенской области: 677 персон, 150 компаний, 119 организаций, 300 связей. Работает офлайн (service worker + precache).

- Публикация: https://89624749057s-source.github.io/penza-influence-map/
- Исходная сборка (Pages-источник): ветка `gh-pages`, корень репозитория.
- Сборка обновляется workflow `.github/workflows/deploy-pages.yml`: он зеркалирует файлы с `karta-vliyaniya-penza.spru.site` в ветку `gh-pages` и запускается вручную (Actions → Deploy PWA to GitHub Pages → Run workflow).

Все пути внутри сборки относительные, поэтому сайт корректно работает по пути `/penza-influence-map/`.
