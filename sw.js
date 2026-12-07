/* Service Worker: Карта влияния · Пензенская область — офлайн-PWA */
'use strict';

/* BUILD и PRECACHE подставляются сборщиком /workspace/build_pwa.py */
const BUILD = '86de63e5bf13';
const CACHE_NAME = 'penza-pwa-' + BUILD;
const PRECACHE = [
  "./css/style.css",
  "./data/penza.json",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./index.html",
  "./js/app.js",
  "./manifest.webmanifest",
  "./photos/5473c70cbaab7b5d9c7f99a408448187.jpg",
  "./photos/67a9b75c683ad520afce03b301cd97e3.JPG",
  "./photos/9a10c87e611e6c1778bc8c9857a524f1.JPG",
  "./photos/Abbakumov_Aleksandr_Vasilevich.jpg",
  "./photos/Abdryashitov_Davlyatsha_Ahatovich.jpg",
  "./photos/Abdullin_Damir_Mahmutovich.jpg",
  "./photos/Abramova_Yuliya_Vladimirovna.jpg",
  "./photos/Ahmerova_Alesya.jpg",
  "./photos/Ahrameev_Yurij_Borisovich.jpg",
  "./photos/Akchurina_Nataliya_Vasilevna.jpg",
  "./photos/Akmasheva_Valentina_Nikolaevna.jpg",
  "./photos/Alekseeva_Elena_Aleksandrovna.jpg",
  "./photos/Alekseeva_Tatyana_Aleksandrovna.jpg",
  "./photos/Altynbaev_Rishat.jpg",
  "./photos/Antonova_Irina_Gennadevna.jpg",
  "./photos/Argatkin_Nikolaj_Aleksandrovich.jpg",
  "./photos/Atyasov_Aleksej_Vasilevich.jpg",
  "./photos/Bajcherova_Tatyana_Ivanovna.jpg",
  "./photos/Balakin_Sergej_Lvovich.jpg",
  "./photos/Balandina_Valentina_Maksimovna.jpg",
  "./photos/Baranov_Aleksej_Aleksandrovich.jpg",
  "./photos/Bedikin_Aleksandr_Vyacheslavovich.jpg",
  "./photos/Berezina_Marina_Aleksandrovna.jpg",
  "./photos/Bibarsov_Zufyar.jpg",
  "./photos/Bochkareva_Evgeniya.jpg",
  "./photos/Bochkov_Andrej_Aleksandrovich.jpg",
  "./photos/Borkina_Olga_Petrovna.jpg",
  "./photos/Buslaev_Mihail_Petrovich.jpg",
  "./photos/Bychkov_Sergey.jpg",
  "./photos/Careva_Svetlana_Anatolevna.jpg",
  "./photos/Chikarev_Mikhail_Viktorovich.jpg",
  "./photos/Chindyaev_Dmitry_Anatolyevich.jpg",
  "./photos/Chugunov_Yurij_Mihajlovich.jpg",
  "./photos/Chugunova_Olga_Evgenevna.jpg",
  "./photos/Chvarkov_Vyacheslav_Mihajlovich.jpg",
  "./photos/Denisov_Oleg_Vyacheslavovich.jpg",
  "./photos/Denisov_Vladimir_Vladimirovich.jpg",
  "./photos/Dilman_Ilya_Vladimirovich.jpg",
  "./photos/Dybnova_Marta.jpg",
  "./photos/Dyukov_Gennadiy_Anatolyevich.jpg",
  "./photos/Egina_Tatyana_Aleksandrovna.jpg",
  "./photos/Egorova_Elena_Nikolaevna.jpg",
  "./photos/Ermakov_Aleksandr_Pavlovich.jpg",
  "./photos/Fayustov_Aleksandr_Ivanovich.jpg",
  "./photos/Fedotov_Sergey.jpg",
  "./photos/Filimonova_Olga_Aleksandrovna.jpg",
  "./photos/Finogeeva_Lyubov.jpg",
  "./photos/Fishman_Andrey.jpg",
  "./photos/Gavrilin_Pavel.jpg",
  "./photos/Gibadullina_Natalya_Vladimirovna.jpg",
  "./photos/Golubkov_Sergej_Aleksandrovich.jpg",
  "./photos/Gordeev_Dmitriy.jpg",
  "./photos/Gorshkov_Dmitry.jpg",
  "./photos/Gorshkova_Irina_Aleksandrovna.jpg",
  "./photos/Gresik_Vitalij_Gennadevich.jpg",
  "./photos/Grishaev_Alexandr.jpg",
  "./photos/Grishina_Elena_Vladimirovna.jpg",
  "./photos/Gudozhnikov_Sergej_Egorovich.jpg",
  "./photos/Guseynov_Evgeniy.jpg",
  "./photos/Hakimov_Almaz.jpg",
  "./photos/Hohlov_Sergej_Vasilevich.jpg",
  "./photos/Ipatova_Natalya.jpg",
  "./photos/Ivanova_Lyubov_Gennadevna.jpg",
  "./photos/Izosimov_Maksim.jpg",
  "./photos/Kabalina_Tatyana_Vladimirovna.jpg",
  "./photos/Kachan_Alexey.jpg",
  "./photos/Kalenov_Yuri_Nikolaevich.jpg",
  "./photos/Kalentev_Roman.jpg",
  "./photos/Kancerova_Natalya.jpg",
  "./photos/Kayukov_Vadim_Vladimirovich.jpg",
  "./photos/Kazakova_Larisa.jpg",
  "./photos/Khvatov_Gennadiy.jpg",
  "./photos/Kiryuhin_Ivan_Alekseevich.jpg",
  "./photos/Knyazev_Alexander_Anatolyevich.jpg",
  "./photos/Komina_Ekaterina_Vladimirovna.jpg",
  "./photos/Komissarova_Galina.jpg",
  "./photos/Konovalov_Dmitrij_Aleksandrovich.jpg",
  "./photos/Konovalov_Igor_Vladimirovich.jpg",
  "./photos/Korolkov_Aleksandr_Aleksandrovich.jpg",
  "./photos/Kosmatchev_Vyacheslav.jpg",
  "./photos/Kosterina_Natalya_Viktorovna.jpg",
  "./photos/Kostin_Valerij_Vladimirovich.jpg",
  "./photos/Kostrikina_Natalya_Leonidovna.jpg",
  "./photos/Kovalev_Ilya.jpg",
  "./photos/Kovrizhnyh_Natalya_Nikolaevna.jpg",
  "./photos/Kozin_Ivan_Aleksandrovich.jpg",
  "./photos/Krasheninnikov_Sergej_Gennadevich.jpg",
  "./photos/Krivcova_Ekaterina_Igorevna.jpg",
  "./photos/Krotkova_Lyudmila_Valentinovna.jpg",
  "./photos/Kryzhko_Pavel_Vyacheslavovich.jpg",
  "./photos/Kudachenkova_Svetlana_Anatolevna.jpg",
  "./photos/Kudinov_Andrey.jpg",
  "./photos/Kudryashova_Larisa_Anatolevna.jpg",
  "./photos/Kulikova_Elena_Vasilevna.jpg",
  "./photos/Kurdyukov_Oleg.jpg",
  "./photos/Kuvaytsev_Viktor.jpg",
  "./photos/Kuzechkin_Sergej_Aleksandrovich.jpg",
  "./photos/Kuznecov_Aleksej_Aleksandrovich.jpg",
  "./photos/Lagutina_Lyudmila_Vladimirovna.jpg",
  "./photos/Lapshin_Aleksandr_Nikolaevich.jpg",
  "./photos/Lapshina_Olga_Nikolaevna.jpg",
  "./photos/Lazareva_Elena_Yurevna.jpg",
  "./photos/Lediaev_Kirill_Alekseevich.jpg",
  "./photos/Linina_Lyudmila_Valentinovna.jpg",
  "./photos/Logacheva_Olga_Aleksandrovna.jpg",
  "./photos/Lukichev_Sergey_Konstantinovich.jpg",
  "./photos/Makarov_Nikolai.jpg",
  "./photos/Maksimov_Marat.jpg",
  "./photos/Maksimov_Mihail_Sergeevich.jpg",
  "./photos/Manukovskij_Dmitrij_Anatolevich.jpg",
  "./photos/Markelova_Svetlana_Aleksandrovna.jpg",
  "./photos/Markov_Vladimir_Fedorovich.jpg",
  "./photos/Maslov_Pavel.jpg",
  "./photos/Mazina_Valeriya_Vladimirovna.jpg",
  "./photos/Medvedeva_Svetlana_Leonidovna.jpg",
  "./photos/Melnikova_Oksana.jpg",
  "./photos/Melnychenko_Oleg.jpg",
  "./photos/Migin_Pavel_Aleksandrovich.jpg",
  "./photos/Moiseev_Yurij_Vladimirovich.jpg",
  "./photos/Nesterov_Sergey_Aleksandrovich.jpg",
  "./photos/Nesterova_Anna_Aleksandrovna.jpg",
  "./photos/Nikitina_Lyudmila_Dmitrievna.jpg",
  "./photos/Nikolaev_Artem.jpg",
  "./photos/Ochkina_Anna.jpg",
  "./photos/Ozerova_Natalya_Vladimirovna.jpg",
  "./photos/Panin_Alexey.jpg",
  "./photos/Panyukhin_Mikhail.jpg",
  "./photos/Pavlutkina_Tamara_Anatolevna.jpg",
  "./photos/Pchelyakov_Vitalij_Nikolaevich.jpg",
  "./photos/Penzin_Igor.jpg",
  "./photos/Perov_Vladimir.jpg",
  "./photos/Plotnikov_Alexandr.jpg",
  "./photos/Pomogajbo_Aleksandr_Aleksandrovich.jpg",
  "./photos/Ponyakin_Alexandr.jpg",
  "./photos/Popkov_Andrey.jpg",
  "./photos/Porukova_Natalya_Ivanovna.jpg",
  "./photos/Prohorov_Nikolaj_Petrovich.jpg",
  "./photos/Prokin_Vladimir.jpg",
  "./photos/Pushkarev_Aleksandr_Ivanovich.jpg",
  "./photos/Reshetchenko_Alevtina_Viktorovna.jpg",
  "./photos/Rogova_Elena_Ivanovna.jpg",
  "./photos/Rybalko_Aleksey_Anatolyevich.jpg",
  "./photos/Sadovov_Artem_Sergeevich.jpg",
  "./photos/Safronov_Sergej_Valentinovich.jpg",
  "./photos/Sagaydachny_Dmitry.jpg",
  "./photos/Sakhno_Grigoriy_Valeryevich.jpg",
  "./photos/Savelev_Artem_Borisovich.jpg",
  "./photos/Saveleva_Vera_Aleksandrovna.jpg",
  "./photos/Semenova_Yuliya_Aleksandrovna.jpg",
  "./photos/Serebryakova_Svetlana_Ivanovna.jpg",
  "./photos/Shaldaeva_Natalya_Vladimirovna.jpg",
  "./photos/Sharikova_Galina_Nikolaevna.jpg",
  "./photos/Shatalova_Svetlana_Vasilevna.jpg",
  "./photos/Shchekin_Vladimir.jpg",
  "./photos/Shigankov_Andrey_Borisovich.webp",
  "./photos/Shilin_Vyacheslav_Nikolaevich.jpg",
  "./photos/Shishov_Valery_Aleksandrovich.jpg",
  "./photos/Shpagin_Alexey_Nikolaevich.jpg",
  "./photos/Shulkin_Andrey_Andreevich.jpg",
  "./photos/Simonov_Nikolay.jpg",
  "./photos/Skudin_Sergej_Viktorovich.jpg",
  "./photos/Slastnyh_Sergey.jpg",
  "./photos/Smirnova_Olga_Aleksandrovna.jpg",
  "./photos/Sorokin_Sergej_Anatolevich.jpg",
  "./photos/Sorokopudov.jpg",
  "./photos/Spirdonov_Konstantin_Vladimirovich.jpg",
  "./photos/Starceva_Tatyana_Vasilevna.jpg",
  "./photos/Stepanov_Andrej_Vladimirovich.jpg",
  "./photos/Stepanov_Artem.jpg",
  "./photos/Strelkova_Tatyana_Nikolaevna.jpg",
  "./photos/Tamonov_Daniil.jpg",
  "./photos/Tancereva_Tatyana_Evgenevna.jpg",
  "./photos/Tryalin_Roman.jpg",
  "./photos/Uhanov_Oleg_Vyacheslavovich.jpg",
  "./photos/Ulyanova_Marina_Anatolevna.jpg",
  "./photos/Urakcheev_Nikolaj_Ahtyamovich.jpg",
  "./photos/Usmanov_Illdar_Maratovich.jpg",
  "./photos/Uvarov_Igor.jpg",
  "./photos/Uzbekov_Vildan_Safiullovich.jpg",
  "./photos/Vakhromov_Aleksandr_Borisovich.jpg",
  "./photos/Vasilev_Vladimir_Yurevich.jpg",
  "./photos/Vasilkina_Natalya_Petrovna.jpg",
  "./photos/Vdovin_Oleg_Viktorovich.jpg",
  "./photos/Vehova_Elena_Sergeevna.jpg",
  "./photos/Vlaskin_Aleksandr_Ivanovich.jpg",
  "./photos/Volkov_Sergey_Vladimirovich.jpg",
  "./photos/Voloshenko_Igor_Olegovich.jpg",
  "./photos/Vorontsov_Sergey.jpg",
  "./photos/Vyazovskij_Aleksandr_Yurevich.jpg",
  "./photos/Yagov_Oleg.jpg",
  "./photos/Yunyashin_Aleksandr_Petrovich.jpg",
  "./photos/Zhenihova_Nina_Ivanovna.jpg",
  "./photos/Zhestkov_Pavel_Gennadevich.jpg",
  "./photos/Zhiryakov_Viktor_Nikolaevich.jpg",
  "./photos/Zhuchkina_Elena_Vyacheslavovna.jpg",
  "./photos/Zotov_Sergej_Vasilevich.jpg",
  "./photos/akimov-dmitriy-aleksandrovich.jpg",
  "./photos/artamoshkin-aleksandr-vladimirovich.jpg",
  "./photos/bushmin-artem-aleksandrovich.jpg",
  "./photos/ivanov-aleksey-anatolevich.jpg",
  "./photos/kazakov-sergey-vladimirovich.jpg",
  "./photos/koshlakov-daniil-evgenevich.jpg",
  "./photos/kukharev-oleg-nikolaevich.jpg",
  "./photos/kuzmichev-evgeniy-anatolevich.jpg",
  "./photos/kuznetsov-vladimir-vladimirovich.jpg",
  "./photos/kuzyakov-nikolay-ivanovich.jpg",
  "./photos/lisin-mikhail-aleksandrovich.jpg",
  "./photos/lvov-dmitriy-andreevich.jpg",
  "./photos/mutovkin-vladimir-borisovich.jpg",
  "./photos/new/cand_3316f2.jpg",
  "./photos/new/cand_588e49.jpg",
  "./photos/new/cand_bryuh.jpg",
  "./photos/new/cand_demin.jpg",
  "./photos/new/fd01.jpg",
  "./photos/new/fd02.jpg",
  "./photos/new/fd03.jpg",
  "./photos/new/fd04.jpg",
  "./photos/new/fd05.jpg",
  "./photos/new/fd06.jpg",
  "./photos/new/fd07.jpg",
  "./photos/new/fd08.jpg",
  "./photos/new/p0035.jpg",
  "./photos/new/p0036.jpg",
  "./photos/new/p0037.jpg",
  "./photos/new/p0038.jpg",
  "./photos/new/p0047.jpg",
  "./photos/new/p0051.jpg",
  "./photos/new/p0077.jpg",
  "./photos/new/p0078.jpg",
  "./photos/new/p0079.jpg",
  "./photos/new/p0080.jpg",
  "./photos/new/p0081.jpg",
  "./photos/new/p0086.jpg",
  "./photos/new/p0091.jpg",
  "./photos/new/p0092.jpg",
  "./photos/new/p0120.jpg",
  "./photos/new/p0132.jpg",
  "./photos/new/p0139.jpg",
  "./photos/new/p0141.jpg",
  "./photos/new/p0144.jpg",
  "./photos/new/p0146.jpg",
  "./photos/new/p0148.jpg",
  "./photos/new/p0150.jpg",
  "./photos/new/p0151.jpg",
  "./photos/new/p0153.jpg",
  "./photos/new/p0163.jpg",
  "./photos/new/p0167.jpg",
  "./photos/new/p0169.jpg",
  "./photos/new/p0170.jpg",
  "./photos/new/p0173.jpg",
  "./photos/new/p0174.jpg",
  "./photos/new/p0185.jpg",
  "./photos/new/p0186.jpg",
  "./photos/new/p0188.jpg",
  "./photos/new/p0189.jpg",
  "./photos/new/p0191.jpg",
  "./photos/new/p0194.jpg",
  "./photos/new/p0198.jpg",
  "./photos/new/p0205.jpg",
  "./photos/new/p0206.jpg",
  "./photos/new/p0220.jpg",
  "./photos/new/p0221.jpg",
  "./photos/new/p0227.jpg",
  "./photos/new/p0228.jpg",
  "./photos/new/p0237.jpg",
  "./photos/new/p0238.jpg",
  "./photos/new/p0239.jpg",
  "./photos/new/p0242.jpg",
  "./photos/new/p0248.jpg",
  "./photos/new/p0252.jpg",
  "./photos/new/p0253.jpg",
  "./photos/new/p0261.jpg",
  "./photos/new/p0266.jpg",
  "./photos/new/p0268.jpg",
  "./photos/new/p0269.jpg",
  "./photos/new/p0270.jpg",
  "./photos/new/p0271.jpg",
  "./photos/new/p0273.jpg",
  "./photos/new/p0274.jpg",
  "./photos/new/p0275.jpg",
  "./photos/new/p0276.jpg",
  "./photos/new/p0278.jpg",
  "./photos/new/p0280.jpg",
  "./photos/new/p0283.jpg",
  "./photos/new/p0285.jpg",
  "./photos/new/p0287.jpg",
  "./photos/new/p0290.jpg",
  "./photos/new/p0291.jpg",
  "./photos/new/p0292.jpg",
  "./photos/new/p0293.jpg",
  "./photos/new/p0294.jpg",
  "./photos/new/p0296.jpg",
  "./photos/new/p0297.jpg",
  "./photos/new/p0298.jpg",
  "./photos/new/p0299.jpg",
  "./photos/new/p0301.jpg",
  "./photos/new/p0302.jpg",
  "./photos/new/p0303.jpg",
  "./photos/new/p0304.jpg",
  "./photos/new/p0305.jpg",
  "./photos/new/p0306.jpg",
  "./photos/new/p0307.jpg",
  "./photos/new/p0308.jpg",
  "./photos/new/p0309.jpg",
  "./photos/new/p0310.jpg",
  "./photos/new/p0311.jpg",
  "./photos/new/p0312.jpg",
  "./photos/new/p0315.jpg",
  "./photos/new/p0316.jpg",
  "./photos/new/p0317.jpg",
  "./photos/new/p0321.jpg",
  "./photos/new/p0322.jpg",
  "./photos/new/p0323.jpg",
  "./photos/new/p0324.jpg",
  "./photos/new/p0325.jpg",
  "./photos/new/p0326.jpg",
  "./photos/new/p0327.jpg",
  "./photos/new/p0328.jpg",
  "./photos/new/p0329.jpg",
  "./photos/new/p0330.jpg",
  "./photos/new/p0331.jpg",
  "./photos/new/p0332.jpg",
  "./photos/new/p0334.jpg",
  "./photos/new/p0336.jpg",
  "./photos/new/pw001.jpg",
  "./photos/new/pw002.jpg",
  "./photos/new/pw003.jpg",
  "./photos/new/pw004.jpg",
  "./photos/new/pw005.jpg",
  "./photos/new/pw006.jpg",
  "./photos/new/pw007.jpg",
  "./photos/new/pw008.jpg",
  "./photos/new/pw009.jpg",
  "./photos/new/pw010.jpg",
  "./photos/new/pw011.jpg",
  "./photos/new/pw012.jpg",
  "./photos/new/pw013.jpg",
  "./photos/new/pw014.jpg",
  "./photos/new/pw015.jpg",
  "./photos/new/pw016.jpg",
  "./photos/new/pw018.jpg",
  "./photos/new/pw020.jpg",
  "./photos/new/pw021.jpg",
  "./photos/new/pw022.jpg",
  "./photos/new/pw023.jpg",
  "./photos/new/pw024.jpg",
  "./photos/new/pw025.jpg",
  "./photos/new/pw026.jpg",
  "./photos/new/pw027.jpg",
  "./photos/new/pw028.jpg",
  "./photos/new/pw029.jpg",
  "./photos/new/pw030.jpg",
  "./photos/new/pw031.jpg",
  "./photos/new/pw032.jpg",
  "./photos/new/pw033.jpg",
  "./photos/new/pw034.jpg",
  "./photos/new/pw035.jpg",
  "./photos/new/pw036.jpg",
  "./photos/new/pw037.jpg",
  "./photos/new/pw038.jpg",
  "./photos/new/pw039.jpg",
  "./photos/new/pw040.jpg",
  "./photos/new/pw041.jpg",
  "./photos/new/pw042.jpg",
  "./photos/new/pw043.jpg",
  "./photos/new/pw044.jpg",
  "./photos/new/pw045.jpg",
  "./photos/obukhov-vladimir-aleksandrovich.jpg",
  "./photos/orlov-pavel-viktorovich.jpg",
  "./photos/padalkina-elena-romanovna.jpg",
  "./photos/panin-boris-aleksandrovich.jpg",
  "./photos/petrov-aleksey-anatolevich.jpg",
  "./photos/petrukhin-roman-nikolaevich.jpg",
  "./photos/rudakova-anna-anatolevna.jpg",
  "./photos/savichev-aleksey-valerevich.jpg",
  "./photos/shalyapin-oleg-vasilevich.jpg",
  "./photos/shuvarin-aleksey-nikolaevich.jpg",
  "./photos/smirnov-aleksandr-vladimirovich.jpg",
  "./photos/smolyakov-viktor-ivanovich.jpg",
  "./photos/suchkov-andrey-aleksandrovich.jpg",
  "./photos/sukhodolov-aleksey-aleksandrovich.jpg",
  "./photos/troshin-aleksey-alekseevich.jpg",
  "./photos/trutnev-aleksandr-vasilevich.jpg",
  "./photos/vasilev-aleksandr-aleksandrovich.jpg",
  "./photos/vasyanin-sergey-viktorovich.jpg",
  "./photos/vodopyanov-andrey-aleksandrovich.jpg",
  "./photos/zhdannikov-andrey-mikhaylovich.jpg",
  "./photos/zhelikhovskiy-denis-olegovich.jpg",
  "./photos/zinovev-yuriy-aleksandrovich.jpg",
  "./photos/zs/Agishev.jpg",
  "./photos/zs/Akchurin.jpg",
  "./photos/zs/Akimov.jpg",
  "./photos/zs/Bajdarov.jpg",
  "./photos/zs/Borisov.jpg",
  "./photos/zs/Chirkov.jpg",
  "./photos/zs/Chistyakova.jpg",
  "./photos/zs/Demidov.jpg",
  "./photos/zs/Dubovickaya.jpg",
  "./photos/zs/Egorov.jpg",
  "./photos/zs/Esyakov.jpg",
  "./photos/zs/Gluhova.jpg",
  "./photos/zs/Gulyakov.jpg",
  "./photos/zs/Kalinin.jpg",
  "./photos/zs/Kochetkov.jpg",
  "./photos/zs/Kravchuk.jpg",
  "./photos/zs/Kulagin.jpg",
  "./photos/zs/Kulikov.jpg",
  "./photos/zs/Lidin.jpg",
  "./photos/zs/Lomovcev.jpg",
  "./photos/zs/Lukyanov.jpg",
  "./photos/zs/Maryin.jpg",
  "./photos/zs/Melnikov.jpg",
  "./photos/zs/Nikolaev.jpg",
  "./photos/zs/Petrov.jpg",
  "./photos/zs/Rybalkin.jpg",
  "./photos/zs/Sharonov.jpg",
  "./photos/zs/Shumilina.jpg",
  "./photos/zs/Spiridonov.jpg",
  "./photos/zs/Starkin.jpg",
  "./photos/zs/Stolyarov.jpg",
  "./photos/zs/Supikov.jpg",
  "./photos/zs/Toshchev.jpg",
  "./photos/zs/Vasilev.jpg",
  "./photos/zs/Vdonin.jpg",
  "./photos/Абузяров_Ринат.jpg",
  "./photos/Агишев_Рустам.jpg",
  "./photos/Акжигитов_Бакир.jpg",
  "./photos/Акчурин_Ильдар_p0066.jpg",
  "./photos/Антонов_Геннадий.jpg",
  "./photos/Апоян_Ара.jpg",
  "./photos/Атюкова_Ольга.jpg",
  "./photos/Байдаров_Сергей_p0054.jpg",
  "./photos/Безяев_Виктор.jpg",
  "./photos/Бибарсов_Рифать.jpg",
  "./photos/Быстров_Александр.jpg",
  "./photos/Валетов_Александр.jpg",
  "./photos/Волков_Владимир.jpg",
  "./photos/Голяев_Евгений.jpg",
  "./photos/Грунтов_Николай.jpg",
  "./photos/Девликамов_Камиль.jpg",
  "./photos/Денисов_Игорь.jpg",
  "./photos/Дмитриев_Александр.jpg",
  "./photos/Дралин_Михаил.jpg",
  "./photos/Журавлёв_Василий.jpg",
  "./photos/Ибрагимов_Рафик.jpg",
  "./photos/Иссаков_Илья.jpg",
  "./photos/Кочергин_Сергей.jpg",
  "./photos/Кочетков_Олег_p0053.jpg",
  "./photos/Кулинцев_Андрей.jpg",
  "./photos/Купцов_Иван.jpg",
  "./photos/Куряев_Валерий.jpg",
  "./photos/Ломовцев_Александр.jpg",
  "./photos/Лукьянов_Николай.jpg",
  "./photos/Лямов_Александр.jpg",
  "./photos/Мартынов_Андрей.jpg",
  "./photos/Мкртчян_Славик.jpg",
  "./photos/Осколков_Юрий.jpg",
  "./photos/Панкова_Лариса.jpg",
  "./photos/Почивалов_Юрий.jpg",
  "./photos/Резниченко_Владимир.jpg",
  "./photos/Рощупкин_Виктор.jpg",
  "./photos/Самойлина_Людмила.jpg",
  "./photos/Семеркова_Любовь.jpg",
  "./photos/Симонов_Денис.jpg",
  "./photos/Старкин_Валерий.jpg",
  "./photos/Суслов_Александр.jpg",
  "./photos/Сычева_Любовь.jpg",
  "./photos/Тоцкий_Олег.jpg",
  "./photos/Трусов_Александр.jpg",
  "./photos/Фирюлин_Иван.jpg",
  "./photos/Чернышев_Александр.jpg",
  "./photos/Шаповал_Олег.jpg",
  "./photos/Шевченко_Андрей.jpg",
  "./photos/Шехтман_Михаил.jpg",
  "./slides/slide1_team.png",
  "./slides/slide2_newteam.png",
  "./slides/slide3_oldteam.png"
];

/* Ядро приложения: обновляется при каждой недельной проверке */
const CORE = [
  './index.html',
  './css/style.css',
  './js/app.js',
  './manifest.webmanifest',
  './data/penza.json'
];

const META_CACHE = 'penza-pwa-meta';
const META_KEY = new URL('./__penza_sw_meta__', self.registration.scope).toString();
const INDEX_URL = new URL('./index.html', self.registration.scope).toString();
const MANIFEST_URL = new URL('./manifest.webmanifest', self.registration.scope).toString();
const DATA_URL = new URL('./data/penza.json', self.registration.scope).toString();
const WEEK = 7 * 24 * 3600 * 1000;
const WINDOW_MS = 30 * 3600 * 1000; /* окно «воскресенье 00:00 → понедельник 06:00» */

/* ---------- хранилище метаданных (Cache API) ---------- */
async function readMeta() {
  try {
    const c = await caches.open(META_CACHE);
    const r = await c.match(META_KEY);
    if (!r) throw new Error('no meta');
    const m = await r.json();
    return m || {};
  } catch (e) {
    return { build: BUILD, lastWeekly: 0, lastCheck: 0, dataEtag: '', dataSize: 0 };
  }
}
async function writeMeta(meta) {
  const c = await caches.open(META_CACHE);
  await c.put(META_KEY, new Response(JSON.stringify(meta), {
    headers: { 'Content-Type': 'application/json' }
  }));
  return meta;
}

/* ---------- окно обновления: ночь с воскресенья на понедельник ---------- */
function sundayWindow(now) {
  const d = new Date(now);
  const day = d.getDay(); /* 0 — воскресенье */
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
  let back;
  if (day === 0) back = 0;                 /* сегодня воскресенье */
  else if (day === 1) back = 1;            /* сегодня понедельник — окно началось вчера */
  else back = day;                         /* назад к последнему воскресенью */
  const start = midnight - back * 24 * 3600 * 1000;
  return { start: start, end: start + WINDOW_MS, inWindow: now >= start && now <= start + WINDOW_MS };
}
function nextWindowStart(now) {
  const d = new Date(now);
  const day = d.getDay();
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
  let add = (7 - day) % 7; /* 0 — сегодня воскресенье */
  if (add === 0) add = 7;
  return midnight + add * 24 * 3600 * 1000;
}

/* ---------- сеть ---------- */
async function isOnline() {
  try {
    const r = await fetch(MANIFEST_URL, { method: 'HEAD', cache: 'no-store' });
    return !!r;
  } catch (e) {
    return false;
  }
}

/* ---------- обновление кеша ---------- */
async function refreshFiles(cache, urls, forceReload) {
  let done = 0, failed = 0;
  for (const u of urls) {
    const url = new URL(u, self.registration.scope).toString();
    try {
      const resp = await fetch(url, { cache: forceReload ? 'reload' : 'no-cache' });
      if (!resp || !resp.ok) { failed++; continue; }
      await cache.put(url, resp.clone());
      done++;
    } catch (e) {
      failed++;
    }
  }
  return { done, failed };
}

/* Основное обновление. mode: 'force' | 'weekly' | 'check' */
async function performUpdate(mode) {
  const meta = await readMeta();
  const now = Date.now();
  const win = sundayWindow(now);
  const online = await isOnline();
  if (!online) {
    meta.lastCheck = now;
    await writeMeta(meta);
    return { status: 'offline', meta: meta, message: 'Нет сети — работает офлайн-версия' };
  }

  const cache = await caches.open(CACHE_NAME);
  let changed = false;
  let dataChanged = false;
  let scope = 'core';

  /* 1. Сверить манифест на сервере: если он изменился — вышла новая сборка */
  let remoteBuild = '';
  try {
    const mr = await fetch(MANIFEST_URL, { cache: 'no-store' });
    if (mr.ok) {
      const j = await mr.json();
      remoteBuild = (j && j.build) || '';
    }
  } catch (e) { /* пусто */ }

  if (remoteBuild && remoteBuild !== BUILD) {
    /* Новая сборка на сервере: обновляем весь набор файлов */
    scope = 'full';
    const res = await refreshFiles(cache, PRECACHE, true);
    changed = true;
    dataChanged = true;
    meta.build = remoteBuild;
    meta.updated = { done: res.done, failed: res.failed };
  } else {
    /* Сборка та же: обновляем ядро и проверяем data/penza.json по ETag/размеру */
    const head = await fetch(DATA_URL, { method: 'HEAD', cache: 'no-store' }).catch(function () { return null; });
    const etag = head ? (head.headers.get('etag') || '') : '';
    const size = head ? parseInt(head.headers.get('content-length') || '0', 10) : 0;
    if ((etag && meta.dataEtag && etag !== meta.dataEtag) || (size && meta.dataSize && size !== meta.dataSize)) {
      dataChanged = true;
    }
    const res = await refreshFiles(cache, CORE, true);
    changed = res.done > 0;
    meta.dataEtag = etag || meta.dataEtag || '';
    meta.dataSize = size || meta.dataSize || 0;
  }

  meta.lastCheck = now;
  if (mode === 'weekly' || mode === 'force') {
    meta.lastWeekly = now;
  }
  await writeMeta(meta);

  let message;
  if (mode === 'force') {
    if (scope === 'full') message = 'Обновлено: загружена новая сборка приложения';
    else if (dataChanged) message = 'Обновлено: данные карты обновились';
    else message = 'Уже свежая версия — обновлений нет';
  } else {
    message = dataChanged ? 'Обновлено: данные карты обновились' : 'Проверено: обновлений нет';
  }
  return { status: dataChanged || scope === 'full' ? 'updated' : 'fresh', meta: meta, message: message, scope: scope };
}

/* ---------- установка / активация ---------- */
self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    let ok = 0, fail = 0;
    for (const u of PRECACHE) {
      const url = new URL(u, self.registration.scope).toString();
      try {
        const resp = await fetch(url, { cache: 'reload' });
        if (!resp || !resp.ok) { fail++; continue; }
        await cache.put(url, resp.clone());
        ok++;
      } catch (e) { fail++; }
    }
    const meta = await readMeta();
    meta.build = BUILD;
    meta.lastCheck = Date.now();
    if (!meta.lastWeekly) meta.lastWeekly = Date.now();
    meta.installed = { ok: ok, fail: fail };
    await writeMeta(meta);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const names = await caches.keys();
    for (const n of names) {
      if (n !== CACHE_NAME && n !== META_CACHE && n.indexOf('penza-pwa-') === 0) {
        await caches.delete(n);
      }
    }
    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.disable(); } catch (e) {}
    }
    await self.clients.claim();
  })());
});

/* ---------- выдача ресурсов: cache-first ---------- */
function keyFor(url) {
  const scope = new URL(self.registration.scope).toString();
  if (url.href.indexOf(scope) === 0) {
    let p = url.href.slice(scope.length);
    if (p === '') p = 'index.html';
    return new URL(p, scope).toString();
  }
  return url.href;
}
async function serve(cached, key) {
  if (/data\/penza\.json/.test(key)) {
    const buf = await cached.arrayBuffer();
    return new Response(buf, {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' }
    });
  }
  return cached;
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async function () {
    const cache = await caches.open(CACHE_NAME);
    const key = keyFor(url);

    if (req.mode === 'navigate') {
      const cached = await cache.match(INDEX_URL);
      if (cached) return cached;
      try {
        const resp = await fetch(req);
        if (resp && resp.ok) { cache.put(INDEX_URL, resp.clone()); }
        return resp;
      } catch (e) {
        return new Response('<!doctype html><meta charset="utf-8"><h1>Офлайн</h1><p>Страница ещё не сохранена в кеше.</p>', {
          status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }
    }

    const cached = await cache.match(key);
    if (cached) return serve(cached, key);
    try {
      const resp = await fetch(req);
      if (resp && resp.ok && resp.type === 'basic') {
        try { await cache.put(key, resp.clone()); } catch (e) {}
      }
      return resp;
    } catch (e) {
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});

/* ---------- сообщения от страницы ---------- */
async function handleMessage(data) {
  const type = data && data.type;
  if (type === 'STATUS') {
    const meta = await readMeta();
    return { ok: true, type: 'STATUS', meta: meta, build: BUILD, nextWindow: nextWindowStart(Date.now()) };
  }
  if (type === 'FORCE_UPDATE') {
    const res = await performUpdate('force');
    broadcast({ type: 'SW_RESULT', result: res });
    return { ok: true, type: 'FORCE_UPDATE', result: res };
  }
  if (type === 'WEEKLY_CHECK') {
    const meta = await readMeta();
    const now = Date.now();
    const win = sundayWindow(now);
    const since = now - (meta.lastWeekly || 0);
    const due = since >= WEEK;
    const inWindow = win.inWindow;
    let res = { status: 'skipped', message: 'Проверено: обновлений нет', meta: meta };
    if (due && (inWindow || since > WEEK + 24 * 3600 * 1000)) {
      res = await performUpdate('weekly');
    } else {
      meta.lastCheck = now;
      await writeMeta(meta);
    }
    broadcast({ type: 'SW_RESULT', result: res });
    return { ok: true, type: 'WEEKLY_CHECK', result: res };
  }
  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
    return { ok: true, type: 'SKIP_WAITING' };
  }
  return { ok: false, error: 'unknown message' };
}

function broadcast(msg) {
  self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(function (list) {
    list.forEach(function (c) { try { c.postMessage(msg); } catch (e) {} });
  });
}

self.addEventListener('message', function (event) {
  const port = event.ports && event.ports[0];
  const data = event.data || {};
  event.waitUntil((async function () {
    let res;
    try { res = await handleMessage(data); }
    catch (e) { res = { ok: false, error: String(e && e.message || e) }; }
    if (port) { try { port.postMessage(res); } catch (e) {} }
  })());
});
