(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var C = 'https://commons.wikimedia.org/wiki/File:';
    TDM.IMG = {
        satellite: 'images/maroc-satellite.jpg',
        satelliteLeger: 'images/maroc-satellite-leger.jpg',
        lointain: 'images/maroc-lointain.jpg'
    };
    TDM.PHOTOS = {
        'marrakech': { fichier: 'images/marrakech.jpg', legende: 'La place Jemaa el-Fna, à Marrakech', auteur: 'Jakub Hałun', licence: 'CC BY 4.0', source: C + 'Jamaa_El_Fna,_Marrakesh,_Morocco,_20250124_1804_7017.jpg' },
        'marrakech-cafe': { fichier: 'images/marrakech-cafe.jpg', legende: 'La place Jemaa el-Fna vue de la terrasse du Café de France', auteur: 'Martin Furtschegger', licence: 'CC BY 3.0', source: C + 'Blick_von_der_Terrasse_des_Caf%C3%A8_de_France_auf_den_Djemaa_el_Fna,_Marrakesch_-_panoramio.jpg' },
        'casablanca': { fichier: 'images/casablanca.jpg', legende: 'La mosquée Hassan II, au bord de l’Atlantique', auteur: 'Milamber’s portfolio (Flickr)', licence: 'CC BY 2.0', source: C + 'Sunshine_on_mosque_Hassan_II_in_Casablanca,_Morocco_-_Flickr_-_Milamber%27s_portfolio.jpg' },
        'casablanca-cafe': { fichier: 'images/casablanca-cafe.jpg', legende: 'L’entrée du Rick’s Café, à Casablanca', auteur: 'Quintin Soloviev', licence: 'CC BY 4.0', source: C + 'Entrance_to_Rick%E2%80%99s_Caf%C3%A9_in_Casablanca.jpg' },
        'tanger': { fichier: 'images/tanger.jpg', legende: 'Le phare du cap Spartel, près de Tanger', auteur: 'Diego Delso', licence: 'CC BY-SA 4.0', source: C + 'Faro_del_cabo_Espartel,_Marruecos,_2015-12-11,_DD_02.JPG' },
        'tanger-cafe': { fichier: 'images/tanger-cafe.jpg', legende: 'Un thé à la menthe au Café Hafa, face à la mer', auteur: 'Ideophagous', licence: 'CC BY-SA 4.0', source: C + 'Caf%C3%A9_Hafa,_Tangier.jpg' },
        'oujda': { fichier: 'images/oujda.jpg', legende: 'Bab Sidi Aïssa, une porte de la médina d’Oujda', auteur: 'Brahim Faraji', licence: 'CC BY-SA 4.0', source: C + 'Bab_Sidi_Aissa_Oujda_Brahim_FARAJI.jpg' },
        'fes': { fichier: 'images/fes.jpg', legende: 'Bab Bou Jeloud, la porte bleue de Fès', auteur: 'Jerzy Strzelecki', licence: 'CC BY 3.0', source: C + 'Bab_Bou_Jeloud(js)1.jpg' },
        'merzouga': { fichier: 'images/merzouga.jpg', legende: 'Les dunes de l’erg Chebbi, à Merzouga', auteur: 'Bjørn Christian Tørrissen', licence: 'CC BY-SA 3.0', source: C + 'Merzouga_Dunes_2011.jpg' },
        'zagora': { fichier: 'images/zagora.jpg', legende: 'Le panneau « Tombouctou 52 jours », à Zagora', auteur: 'tifoultoute', licence: 'CC BY-SA 4.0', source: C + 'Zagora_panneau.jpg' },
        'tata': { fichier: 'images/tata.jpg', legende: 'Une rue à arcades de Tata', auteur: 'Joachim und Peter', licence: 'CC BY-SA 4.0', source: C + 'Tata.JPG' },
        'guelmim': { fichier: 'images/guelmim.jpg', legende: 'Une porte monumentale à l’entrée de Guelmim', auteur: 'Mhobl', licence: 'CC BY-SA 4.0', source: C + 'Westliches_Stadttor_von_Guelmim_in_Marokko.jpg' },
        'laayoune': { fichier: 'images/laayoune.jpg', legende: 'Une grande place de Laâyoune, la nuit, vue du ciel', auteur: 'Zakaria Taberkant / Commune de Laâyoune', licence: 'CC BY-SA 4.0', source: C + 'Aerial_photograph_of_Laayoune_01.jpg' },
        'dakhla': { fichier: 'images/dakhla.jpg', legende: 'Kitesurf sur la lagune de Dakhla', auteur: 'Lärchenholz', licence: 'CC BY-SA 4.0', source: C + 'Kitesurfing_in_Dakhla,_Western_Sahara.JPG' },
        'agadir': { fichier: 'images/agadir.jpg', legende: 'La kasbah d’Agadir Oufella', auteur: 'Mwintirew', licence: 'CC BY-SA 4.0', source: C + 'Kasbah_of_Agadir_Oufella.jpg' },
        'souk': { fichier: 'images/souk.jpg', legende: 'Lanternes du souk Haddadine, à Marrakech', auteur: 'Petar Milošević', licence: 'CC BY-SA 4.0', source: C + 'Oriental_hanging_lanterns._Souk_Haddadine,_Marrakech_Medina_(%D8%B3%D9%88%D9%82_%D8%A7%D9%84%D8%AD%D8%AF%D8%A7%D8%AF%D9%8A%D9%86_%D9%85%D8%B1%D8%A7%D9%83%D8%B4).jpg' },
        'train': { fichier: 'images/train.jpg', legende: 'Le train Al Boraq en gare de Tanger', auteur: 'إيان (Wikimedia Commons)', licence: 'CC BY-SA 4.0', source: C + 'ONCF_Al_Boraq_at_Tangier_Terminus.jpg' },
        'riad': { fichier: 'images/riad.jpg', legende: 'Le patio d’un riad marocain', auteur: 'Arnaud 25', licence: 'CC BY-SA 3.0', source: C + 'Riad_Maroc_031.JPG' }
    };
    TDM.LICENCES = {
        'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/deed.fr',
        'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/deed.fr',
        'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.fr',
        'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/deed.fr',
        'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr'
    };
    TDM.PHOTOS_EVENEMENT = { souk: 'souk', train: 'train', riad: 'riad' };
    TDM.GUIDES = {
        marrakech: {
            voir: ['La place Jemaa el-Fna, ses conteurs, ses musiciens et ses jus d’orange pressée', 'La Koutoubia et son minaret du XIIe siècle', 'Le jardin Majorelle et son bleu éclatant'],
            gouter: 'La tanjia, une viande qui mijote pendant des heures dans une jarre en terre.',
            the: { nom: 'Les terrasses de la place', texte: 'Monte sur une terrasse, comme celle du Café de France, pour voir la place s’illuminer à la tombée du jour.' },
            carte: 'Place Jemaa el-Fna, Marrakech'
        },
        casablanca: {
            voir: ['La mosquée Hassan II : son minaret de 210 mètres compte parmi les plus hauts du monde', 'La corniche d’Aïn Diab, face à l’océan', 'Le quartier des Habous et ses pâtisseries'],
            gouter: 'Du poisson grillé tout frais, près du port.',
            the: { nom: 'Rick’s Café', texte: 'Un café-restaurant qui recrée le décor du film « Casablanca », sorti en 1942.' },
            carte: 'Mosquée Hassan II, Casablanca'
        },
        tanger: {
            voir: ['Le cap Spartel, là où l’Atlantique rencontre la Méditerranée', 'Les grottes d’Hercule, creusées par la mer', 'La kasbah, tout en haut de la médina'],
            gouter: 'La bissara, une soupe de fèves bien chaude, avec un filet d’huile d’olive.',
            the: { nom: 'Café Hafa', texte: 'Ouvert en 1921 : des terrasses en escalier face au détroit de Gibraltar. Par temps clair, on aperçoit l’Espagne.' },
            carte: 'Café Hafa, Tanger'
        },
        oujda: {
            voir: ['La médina et ses portes, comme Bab Sidi Abdelwahab', 'Le parc Lalla Aïcha, pour une pause au vert', 'La plage de Saïdia, à une heure de route'],
            gouter: 'La karane, un flan de pois chiches vendu tout chaud dans la rue.',
            the: { nom: 'Près des remparts', texte: 'Installe-toi à une terrasse près des portes de la médina. Avec un peu de chance, tu entendras de la musique gharnati, l’héritage andalou de la ville.' },
            carte: 'Médina, Oujda'
        },
        fes: {
            voir: ['La médina de Fès el-Bali, immense labyrinthe sans voitures, classée par l’UNESCO', 'Bab Bou Jeloud, la porte bleue', 'Les tanneries Chouara et leurs cuves de couleurs'],
            gouter: 'La pastilla, un feuilleté sucré-salé saupoudré de sucre et de cannelle.',
            the: { nom: 'Café Clock', texte: 'Un café caché dans une ruelle de la médina, près de la médersa Bou Inania, avec une terrasse sur les toits.' },
            carte: 'Bab Bou Jeloud, Fès'
        },
        merzouga: {
            voir: ['L’erg Chebbi, des dunes qui montent jusqu’à 150 mètres', 'Le lever du soleil du haut d’une dune', 'Une nuit en bivouac, sous un ciel plein d’étoiles'],
            gouter: 'La madfouna, un pain farci cuit sous la braise, surnommé « pizza berbère ».',
            the: { nom: 'Au bivouac', texte: 'Un thé sous la tente, au pied des dunes, quand le sable devient orange.' },
            carte: 'Erg Chebbi, Merzouga'
        },
        zagora: {
            voir: ['Le célèbre panneau « Tombouctou 52 jours »… à dos de dromadaire', 'La palmeraie de la vallée du Drâa', 'Tamegroute, ses poteries vertes et sa vieille bibliothèque'],
            gouter: 'Les dattes de la vallée du Drâa.',
            the: { nom: 'Dans la palmeraie', texte: 'Un thé à l’ombre des palmiers, au bord des jardins.' },
            carte: 'Zagora, Maroc'
        },
        tata: {
            voir: ['Ses rues roses bordées d’arcades', 'Les palmeraies et les oasis de l’Anti-Atlas', 'Des gravures sur la roche vieilles de plusieurs milliers d’années, dans les environs'],
            gouter: 'Les dattes des oasis, avec un verre de lait.',
            the: { nom: 'Sous les arcades', texte: 'Un thé à l’ombre des arcades, quand le soleil tape fort.' },
            carte: 'Tata, Maroc'
        },
        guelmim: {
            voir: ['Le souk aux dromadaires, le samedi matin', 'La plage Blanche, immense plage sauvage sur l’Atlantique', 'L’oasis de Tighmert'],
            gouter: 'Le lait de chamelle, que l’on boit bien frais.',
            the: { nom: 'Sous la khaïma', texte: 'Dans le Sud, le thé se prépare lentement et se sert en trois petits verres.' },
            carte: 'Guelmim, Maroc'
        },
        laayoune: {
            voir: ['La grande place du Mechouar', 'Les dunes, aux portes de la ville', 'La plage de Foum El Oued'],
            gouter: 'Le poisson de l’Atlantique, grillé tout simplement.',
            the: { nom: 'Sur la grande place', texte: 'Un thé en soirée, quand l’air se rafraîchit et que les familles sortent se promener.' },
            carte: 'Place Mechouar, Laâyoune'
        },
        dakhla: {
            voir: ['La lagune, paradis du kitesurf', 'La dune Blanche, posée au milieu de l’eau', 'Les flamants roses et les dauphins de la baie'],
            gouter: 'Les huîtres de Dakhla, élevées dans la lagune.',
            the: { nom: 'Face à la lagune', texte: 'Un thé en regardant les voiles de kitesurf filer sur l’eau.' },
            carte: 'Lagune de Dakhla'
        },
        agadir: {
            voir: ['La kasbah d’Agadir Oufella, tout en haut de la colline : on y monte en téléphérique', 'La grande plage de sable, en pleine ville', 'Le souk El Had et ses milliers d’étals'],
            gouter: 'Les sardines grillées du port, et l’amlou, une pâte d’amandes à l’huile d’argan.',
            the: { nom: 'Sur la promenade', texte: 'Un thé sur la promenade du bord de mer, au coucher du soleil.' },
            carte: 'Kasbah Agadir Oufella'
        }
    };
})();
