(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    TDM.langue = 'fr';
    TDM.AR = TDM.AR || {};
    TDM.t = function (fr, valeurs) {
        var s = (TDM.langue === 'ar' && TDM.AR[fr]) || fr;
        if (valeurs)
            s = s.replace(/(\b[dD]e )?\{(\w+)\}/g, function (m, de, k) {
                if (valeurs[k] == null)
                    return m;
                var v = String(valeurs[k]);
                if (de && TDM.langue !== 'ar' && /^(<[^>]+>)*[aeiouàâäéèêëîïôöùûü]/i.test(v))
                    return de.charAt(0) + '’' + v;
                return (de || '') + v;
            });
        return s;
    };
    TDM.tx = function (objet, champ) {
        return (TDM.langue === 'ar' && objet[champ + 'Ar']) || objet[champ];
    };
    var PIONS = [
        { id: 'yasmine', nom: 'Yasmine', teinte: 'rouge', couleur: '#d2402f', clair: '#eb8f80', fonce: '#9c2a1d' },
        { id: 'omar', nom: 'Omar', teinte: 'bleu', couleur: '#2f6db5', clair: '#8db4e2', fonce: '#1f4c85' },
        { id: 'salma', nom: 'Salma', teinte: 'vert', couleur: '#3b9548', clair: '#93cc9b', fonce: '#27692f' },
        { id: 'adam', nom: 'Adam', teinte: 'violet', couleur: '#7c4db8', clair: '#b79ae0', fonce: '#573386' }
    ];
    var VILLES = {
        marrakech: { nom: 'Marrakech', ar: 'مراكش', lon: -7.99, lat: 31.63, surnom: 'la ville rouge', motif: 'koutoubia', cadre: 'rond', encre: '#b3321f', angle: -8, etiq: 'd' },
        casablanca: { nom: 'Casablanca', ar: 'الدار البيضاء', lon: -7.59, lat: 33.57, surnom: 'la ville blanche', motif: 'mosquee', cadre: 'rect', encre: '#1f5e8c', angle: 6, etiq: 'g' },
        tanger: { nom: 'Tanger', ar: 'طنجة', lon: -5.80, lat: 35.77, surnom: 'la porte de l’Afrique', motif: 'phare', cadre: 'rond', encre: '#17605a', angle: -12, etiq: 'g' },
        oujda: { nom: 'Oujda', ar: 'وجدة', lon: -1.91, lat: 34.68, surnom: 'la capitale de l’Oriental', motif: 'porte', cadre: 'octo', encre: '#6a3d9a', angle: 9, etiq: 'd' },
        fes: { nom: 'Fès', ar: 'فاس', lon: -5.00, lat: 34.03, surnom: 'la capitale spirituelle', motif: 'zellige', cadre: 'octo', encre: '#1c4fa0', angle: -5, etiq: 'h' },
        merzouga: { nom: 'Merzouga', ar: 'مرزوكة', lon: -4.01, lat: 31.10, surnom: 'au pied des grandes dunes', motif: 'dunes', cadre: 'rond', encre: '#c2571a', angle: 11, etiq: 'd' },
        zagora: { nom: 'Zagora', ar: 'زاكورة', lon: -5.84, lat: 30.33, surnom: 'la porte du désert', motif: 'palmier', cadre: 'rect', encre: '#2f7d3a', angle: -10, etiq: 'b' },
        tata: { nom: 'Tata', ar: 'طاطا', lon: -7.97, lat: 29.74, surnom: 'l’oasis de l’Anti-Atlas', motif: 'ksar', cadre: 'rond', encre: '#8a4b1f', angle: 7, etiq: 'h' },
        guelmim: { nom: 'Guelmim', ar: 'كلميم', lon: -10.06, lat: 28.99, surnom: 'la porte du Sahara', motif: 'dromadaire', cadre: 'octo', encre: '#a8322b', angle: -7, etiq: 'd' },
        laayoune: { nom: 'Laâyoune', ar: 'العيون', lon: -13.0, lat: 27.12, surnom: 'la ville des sources', motif: 'tente', cadre: 'rond', encre: '#0f6e8c', angle: 10, etiq: 'd' },
        dakhla: { nom: 'Dakhla', ar: 'الداخلة', lon: -15.93, lat: 23.72, surnom: 'la perle du Sud', motif: 'kite', cadre: 'rect', encre: '#1565a8', angle: -9, etiq: 'd' },
        agadir: { nom: 'Agadir', ar: 'أكادير', lon: -9.60, lat: 30.42, surnom: 'la grande baie du Souss', motif: 'barque', cadre: 'rond', encre: '#1d7a6c', angle: 5, etiq: 'g' },
        essaouira: { nom: 'Essaouira', ar: 'الصويرة', lon: -9.77, lat: 31.51, surnom: 'la cité des alizés', motif: 'barque', cadre: 'rond', encre: '#1565a8', angle: -6, etiq: 'g' },
        safi: { nom: 'Safi', ar: 'آسفي', lon: -9.24, lat: 32.30, surnom: 'la capitale de la poterie', motif: 'zellige', cadre: 'octo', encre: '#1c4fa0', angle: 8, etiq: 'g' },
        eljadida: { nom: 'El Jadida', ar: 'الجديدة', lon: -8.51, lat: 33.25, surnom: 'la cité portugaise', motif: 'phare', cadre: 'rect', encre: '#17605a', angle: -9, etiq: 'g' },
        rabat: { nom: 'Rabat', ar: 'الرباط', lon: -6.84, lat: 34.02, surnom: 'la capitale du royaume', motif: 'mosquee', cadre: 'rond', encre: '#b3321f', angle: 7, etiq: 'g' },
        larache: { nom: 'Larache', ar: 'العرائش', lon: -6.16, lat: 35.19, surnom: 'la perle du Loukkos', motif: 'barque', cadre: 'octo', encre: '#1d7a6c', angle: -11, etiq: 'g' },
        tetouan: { nom: 'Tétouan', ar: 'تطوان', lon: -5.37, lat: 35.57, surnom: 'la colombe blanche', motif: 'zellige', cadre: 'rond', encre: '#6a3d9a', angle: 6, etiq: 'd' },
        chefchaouen: { nom: 'Chefchaouen', ar: 'شفشاون', lon: -5.27, lat: 35.17, surnom: 'la ville bleue', motif: 'porte', cadre: 'rect', encre: '#1565a8', angle: -8, etiq: 'b' },
        alhoceima: { nom: 'Al Hoceima', ar: 'الحسيمة', lon: -3.93, lat: 35.25, surnom: 'la perle de la Méditerranée', motif: 'barque', cadre: 'rond', encre: '#0f6e8c', angle: 10, etiq: 'b' },
        nador: { nom: 'Nador', ar: 'الناظور', lon: -2.93, lat: 35.17, surnom: 'la ville de la lagune', motif: 'kite', cadre: 'octo', encre: '#17605a', angle: -7, etiq: 'd' },
        taza: { nom: 'Taza', ar: 'تازة', lon: -4.01, lat: 34.21, surnom: 'la porte entre le Rif et l’Atlas', motif: 'porte', cadre: 'rond', encre: '#8a4b1f', angle: 9, etiq: 'b' },
        meknes: { nom: 'Meknès', ar: 'مكناس', lon: -5.55, lat: 33.89, surnom: 'la cité de Moulay Ismaïl', motif: 'porte', cadre: 'octo', encre: '#2f7d3a', angle: -10, etiq: 'g' },
        ifrane: { nom: 'Ifrane', ar: 'إفران', lon: -5.11, lat: 33.53, surnom: 'la petite Suisse du Maroc', motif: 'ksar', cadre: 'rect', encre: '#2f7d3a', angle: 5, etiq: 'd' },
        khenifra: { nom: 'Khénifra', ar: 'خنيفرة', lon: -5.67, lat: 32.94, surnom: 'la ville rouge des Zayanes', motif: 'ksar', cadre: 'rond', encre: '#a8322b', angle: -6, etiq: 'd' },
        benimellal: { nom: 'Béni Mellal', ar: 'بني ملال', lon: -6.35, lat: 32.34, surnom: 'la ville des sources', motif: 'palmier', cadre: 'octo', encre: '#1d7a6c', angle: 8, etiq: 'g' },
        errachidia: { nom: 'Errachidia', ar: 'الرشيدية', lon: -4.43, lat: 31.93, surnom: 'la porte du Tafilalet', motif: 'palmier', cadre: 'rect', encre: '#c2571a', angle: -9, etiq: 'd' },
        ouarzazate: { nom: 'Ouarzazate', ar: 'ورزازات', lon: -6.90, lat: 30.92, surnom: 'la ville du cinéma', motif: 'ksar', cadre: 'rond', encre: '#b3321f', angle: 7, etiq: 'd' },
        taroudant: { nom: 'Taroudant', ar: 'تارودانت', lon: -8.88, lat: 30.47, surnom: 'la petite Marrakech', motif: 'porte', cadre: 'octo', encre: '#c2571a', angle: -5, etiq: 'b' },
        tiznit: { nom: 'Tiznit', ar: 'تزنيت', lon: -9.73, lat: 29.70, surnom: 'la capitale de l’argent', motif: 'etoile', cadre: 'rond', encre: '#6a3d9a', angle: 9, etiq: 'g' },
        tantan: { nom: 'Tan-Tan', ar: 'طانطان', lon: -11.10, lat: 28.44, surnom: 'la ville du grand moussem', motif: 'tente', cadre: 'rect', encre: '#a8322b', angle: -8, etiq: 'd' },
        smara: { nom: 'Es-Semara', ar: 'السمارة', lon: -11.67, lat: 26.74, surnom: 'la cité du désert', motif: 'dromadaire', cadre: 'rond', encre: '#8a4b1f', angle: 6, etiq: 'd' }
    };
    var VOYAGES = {
        tour: { nom: 'Grand tour', sous: '18 villes', villes: ['marrakech', 'essaouira', 'casablanca', 'rabat', 'tanger', 'chefchaouen', 'oujda', 'fes', 'meknes', 'ifrane', 'merzouga', 'zagora', 'ouarzazate', 'guelmim', 'laayoune', 'dakhla', 'agadir', 'taroudant'] },
        villes: { nom: 'Grandes villes', sous: '24 villes, partie longue', villes: ['marrakech', 'safi', 'eljadida', 'casablanca', 'rabat', 'larache', 'tanger', 'tetouan', 'chefchaouen', 'alhoceima', 'nador', 'oujda', 'taza', 'fes', 'meknes', 'khenifra', 'benimellal', 'errachidia', 'ouarzazate', 'guelmim', 'laayoune', 'dakhla', 'agadir', 'essaouira'] },
        mer: { nom: 'Côte et mer', sous: '12 villes, retour en bateau', villes: ['tanger', 'larache', 'rabat', 'casablanca', 'eljadida', 'safi', 'essaouira', 'agadir', 'tiznit', 'tantan', 'laayoune', 'dakhla'] },
        sahara: { nom: 'Sahara', sous: '10 villes du désert', villes: ['guelmim', 'tantan', 'laayoune', 'dakhla', 'smara', 'tata', 'zagora', 'merzouga', 'errachidia', 'ouarzazate'] }
    };
    var LARGE = [[-16.3, 23.42], [-16.62, 23.85], [-16.3, 24.6], [-15.55, 25.7], [-14.4, 26.95], [-13.5, 28.3], [-12.0, 29.0], [-10.95, 29.6]];
    var VIA = {
        'dakhla>agadir': LARGE.concat([[-10.2, 30.15]]),
        'dakhla>tanger': LARGE.concat([[-10.35, 30.6], [-10.3, 31.6], [-9.75, 32.5], [-8.9, 33.4], [-7.7, 34.15], [-6.95, 34.9], [-6.45, 35.55]]),
        'laayoune>dakhla': [[-13.25, 26.2], [-14.0, 25.0], [-15.0, 24.2]],
        'guelmim>laayoune': [[-10.9, 28.2], [-12.1, 27.55]],
        'tantan>laayoune': [[-12.1, 27.7]],
        'rabat>tanger': [[-6.1, 34.6], [-5.75, 35.25]],
        'chefchaouen>oujda': [[-4.2, 34.85], [-3.0, 34.75]],
        'alhoceima>nador': [[-3.4, 35.02]],
        'ifrane>merzouga': [[-4.75, 32.6]],
        'dakhla>smara': [[-14.3, 24.7], [-12.8, 25.8]]
    };
    var MERS = { 'dakhla>agadir': true, 'dakhla>tanger': true };
    var TRAJETS = [], PARCOURS = [];
    function choisir(id) {
        var v = VOYAGES[id] ? id : 'tour', liste = VOYAGES[v].villes, rang = 0;
        var motif = ['flore', 'evenement', 'faune', 'ressource', 'flore', 'faune', 'evenement', 'ressource'];
        TRAJETS.length = 0;
        PARCOURS.length = 0;
        liste.forEach(function (de, k) {
            var a = liste[(k + 1) % liste.length], cle = de + '>' + a, via = VIA[cle] || [], L = 0, cases = [];
            var pts = [[VILLES[de].lon, VILLES[de].lat]].concat(via, [[VILLES[a].lon, VILLES[a].lat]]);
            for (var i = 1; i < pts.length; i++)
                L += Math.hypot((pts[i][0] - pts[i - 1][0]) * 90, (pts[i][1] - pts[i - 1][1]) * 100);
            var nb = L < 62 ? 0 : L < 100 ? 1 : L < 240 ? 2 : L < 430 ? 3 : L < 800 ? 4 : Math.round(L / 280);
            for (var c = 0; c < nb; c++)
                cases.push(motif[rang++ % motif.length]);
            TRAJETS.push({ de: de, cases: cases, via: via, mer: !!MERS[cle] });
        });
        TRAJETS.forEach(function (t, k) {
            PARCOURS.push({ type: 'ville', ville: t.de, trajet: k });
            t.cases.forEach(function (c) { PARCOURS.push({ type: c, trajet: k, mer: !!t.mer }); });
        });
        TDM.donnees.voyage = v;
        return v;
    }
    var COULEURS = {
        flore: { nom: 'Flore', article: 'la pioche Flore', teinte: '#3f9c4b', fonce: '#2a7036', pale: '#e3f4dc' },
        faune: { nom: 'Faune', article: 'la pioche Faune', teinte: '#e5752b', fonce: '#b3531a', pale: '#fde6d3' },
        ressource: { nom: 'Ressource', article: 'la pioche Ressource', teinte: '#7b4bb7', fonce: '#573386', pale: '#ece2f8' },
        evenement: { nom: 'Événement', article: 'la pioche Événement', teinte: '#dba514', fonce: '#a87a08', pale: '#fbefc6' },
        saveur: { nom: 'Saveur', article: 'les souvenirs', teinte: '#c2456b', fonce: '#8f2c4b', pale: '#fbe1ea' },
        artisanat: { nom: 'Artisanat', article: 'les souvenirs', teinte: '#1b8a8f', fonce: '#11636a', pale: '#d9f1f0' }
    };
    var CARTES = {
        flore: [
            { id: 'arganier', nom: 'Arganier', lieu: 'Plaine du Souss',
                texte: 'Il pousse presque uniquement dans le sud-ouest du Maroc. Les chèvres grimpent dans ses branches pour croquer ses fruits !',
                saviez: 'La forêt d’arganiers est une réserve de biosphère de l’UNESCO depuis 1998. Ses racines très profondes retiennent le sol et freinent l’avancée du désert.' },
            { id: 'cedre', nom: 'Cèdre de l’Atlas', lieu: 'Moyen Atlas',
                texte: 'Ce géant des montagnes peut atteindre 40 mètres de haut. Dans ses forêts vivent les singes magots.',
                saviez: 'Près d’Azrou, le célèbre cèdre Gouraud aurait vécu environ 800 ans. Le bois de cèdre, très parfumé, sert à sculpter les plafonds et les portes des palais.' },
            { id: 'palmier', nom: 'Palmier-dattier', lieu: 'Oasis du Drâa et du Tafilalet',
                texte: 'C’est le roi des oasis ! À son ombre poussent des arbres fruitiers, des légumes et des céréales.',
                saviez: 'On dit que le palmier vit « les pieds dans l’eau et la tête au soleil ». La palmeraie du Tafilalet, près d’Erfoud, est l’une des plus grandes oasis du Maroc.' },
            { id: 'rose', nom: 'Rose de Damas', lieu: 'Vallée des Roses',
                texte: 'Au printemps, on la cueille à l’aube dans la vallée des Roses pour fabriquer de l’eau de rose.',
                saviez: 'Chaque mois de mai, la ville de Kelâat M’Gouna fête les roses. Il faut plusieurs tonnes de pétales pour obtenir un seul litre d’huile essentielle.' },
            { id: 'olivier', nom: 'Olivier', lieu: 'Région de Meknès et de Fès',
                texte: 'Symbole de paix, il peut vivre plusieurs siècles. Ses olives donnent une huile dorée.',
                saviez: 'Le Maroc est l’un des grands pays producteurs d’olives. Autour de Meknès et de Fès, on presse encore l’huile dans des moulins traditionnels appelés maâsras.' },
            { id: 'figuier', nom: 'Figuier de Barbarie', lieu: 'Région de Sidi Ifni',
                texte: 'Ce cactus aux raquettes piquantes donne en été des fruits bien sucrés.',
                saviez: 'Venu d’Amérique il y a environ cinq siècles, il sert de clôture naturelle autour des champs. De ses pépins, on tire une huile précieuse.' },
            { id: 'menthe', nom: 'Menthe nanah', lieu: 'Région de Meknès',
                texte: 'Sans elle, pas de thé marocain ! On la cueille bien fraîche, le matin.',
                saviez: 'Le thé à la menthe se verse de très haut pour le faire mousser. La menthe de Meknès est particulièrement réputée.' },
            { id: 'amandier', nom: 'Amandier', lieu: 'Anti-Atlas',
                texte: 'Dès le mois de février, ses fleurs blanches et roses couvrent les vallées de l’Anti-Atlas.',
                saviez: 'À Tafraoute, on fête chaque année les amandiers en fleurs. Mélangées à l’huile d’argan et au miel, les amandes donnent l’amlou, une délicieuse pâte à tartiner.' }
        ],
        faune: [
            { id: 'magot', nom: 'Macaque de Barbarie', lieu: 'Moyen Atlas et Rif',
                texte: 'C’est le seul macaque d’Afrique ! Il vit dans les forêts de cèdres et n’a presque pas de queue.',
                saviez: 'Chez les magots, les papas s’occupent beaucoup des bébés : ils les portent et les toilettent. L’espèce est menacée et protégée.' },
            { id: 'fennec', nom: 'Fennec', lieu: 'Sahara',
                texte: 'Le plus petit renard du monde a d’immenses oreilles : elles l’aident à évacuer la chaleur et à entendre ses proies sous le sable.',
                saviez: 'Le fennec dort le jour dans un terrier bien frais et sort la nuit. Il peut rester très longtemps sans boire : l’eau de sa nourriture lui suffit.' },
            { id: 'dromadaire', nom: 'Dromadaire', lieu: 'Sahara',
                texte: 'Une seule bosse, remplie de graisse et non d’eau ! C’est sa réserve d’énergie pour les longues traversées.',
                saviez: 'Assoiffé, un dromadaire peut boire une centaine de litres d’eau en quelques minutes. Ses longs cils et ses narines qui se ferment le protègent des tempêtes de sable.' },
            { id: 'flamant', nom: 'Flamant rose', lieu: 'Lagunes, de Merja Zerga à Dakhla',
                texte: 'Il doit sa couleur aux petites algues et crevettes qu’il avale. On l’observe dans les lagunes de la côte.',
                saviez: 'Les flamants dorment souvent sur une seule patte. Leurs poussins naissent gris et ne deviennent roses qu’au bout de quelques années.' },
            { id: 'dauphin', nom: 'Dauphin', lieu: 'Baie de Dakhla, détroit de Gibraltar',
                texte: 'Dans la baie de Dakhla, les dauphins accompagnent parfois les bateaux en bondissant.',
                saviez: 'Chaque dauphin a un sifflement unique, un peu comme un prénom. Au large de Tanger, le détroit de Gibraltar voit aussi passer des orques et des baleines.' },
            { id: 'ibis', nom: 'Ibis chauve', lieu: 'Parc national de Souss-Massa',
                texte: 'Cet oiseau au crâne nu est l’un des plus rares du monde. Presque tous les ibis chauves sauvages vivent près d’Agadir.',
                saviez: 'Le parc national de Souss-Massa protège les falaises où il niche. Grâce aux gardiens du parc, leur nombre augmente peu à peu.' },
            { id: 'gazelle', nom: 'Gazelle dorcas', lieu: 'Plaines du Sahara',
                texte: 'Fine et légère, elle bondit à toute vitesse dans les plaines du désert. Elle peut presque se passer de boire.',
                saviez: 'La gazelle dorcas trouve son eau dans les plantes qu’elle mange. Pour prévenir les autres d’un danger, elle fait de grands bonds, les quatre pattes tendues.' },
            { id: 'cigogne', nom: 'Cigogne blanche', lieu: 'Remparts de Marrakech',
                texte: 'Elle bâtit d’énormes nids sur les remparts et les minarets. À Marrakech, on la voit au-dessus du palais El Badi.',
                saviez: 'Beaucoup de cigognes d’Europe passent l’hiver au Maroc en traversant le détroit de Gibraltar. On dit qu’elles portent bonheur aux maisons qui les accueillent.' }
        ],
        ressource: [
            { id: 'argan', nom: 'Huile d’argan', lieu: 'Coopératives du Souss',
                texte: 'On l’appelle « l’or liquide ». Des coopératives de femmes cassent les noix à la main pour en extraire l’huile.',
                saviez: 'Il faut environ 30 kilos de fruits et de longues heures de travail pour obtenir un litre d’huile. Ce savoir-faire est inscrit au patrimoine culturel immatériel de l’UNESCO.' },
            { id: 'safran', nom: 'Safran', lieu: 'Taliouine',
                texte: 'C’est « l’or rouge » de Taliouine ! On récolte à la main les trois filaments rouges de chaque fleur de crocus.',
                saviez: 'Il faut environ 150 fleurs pour obtenir un seul gramme de safran. La cueillette se fait à l’aube, en automne, avant que les fleurs ne s’ouvrent au soleil.' },
            { id: 'dattes', nom: 'Dattes Majhoul', lieu: 'Oasis du Tafilalet',
                texte: 'La « reine des dattes » est née dans les oasis du Tafilalet. Elle est grosse, moelleuse et très sucrée.',
                saviez: 'Les dattes et le lait sont offerts aux invités en signe de bienvenue. Chaque automne, la ville d’Erfoud organise un grand salon consacré aux dattes.' },
            { id: 'phosphate', nom: 'Phosphate', lieu: 'Khouribga',
                texte: 'Cette roche sert à fabriquer des engrais pour nourrir les cultures. Le Maroc en possède les plus grandes réserves du monde.',
                saviez: 'Les phosphates se sont formés il y a des millions d’années au fond d’une mer disparue. Près de Khouribga, on y trouve des fossiles de requins et de reptiles marins géants.' },
            { id: 'sardine', nom: 'Sardine', lieu: 'Ports de l’Atlantique',
                texte: 'Reine des ports de l’Atlantique, de Safi à Dakhla. Le Maroc est l’un des champions du monde de la sardine !',
                saviez: 'Des courants froids remontent le long de la côte et apportent beaucoup de nourriture : c’est l’une des mers les plus poissonneuses du monde.' },
            { id: 'ghassoul', nom: 'Ghassoul', lieu: 'Vallée de la Moulouya',
                texte: 'Cette argile savonneuse ne se trouve que dans les montagnes du Maroc. On l’utilise au hammam pour laver la peau et les cheveux.',
                saviez: 'Son nom vient d’un mot arabe qui signifie « laver ». On l’extrait sous terre, puis on la fait sécher au soleil avant de la réduire en plaquettes.' },
            { id: 'soleil', nom: 'Énergie du soleil', lieu: 'Ouarzazate',
                texte: 'Près de Ouarzazate, des milliers de miroirs captent la lumière du soleil pour produire de l’électricité.',
                saviez: 'La centrale Noor est l’un des plus grands complexes solaires du monde. Elle stocke la chaleur dans du sel fondu pour produire de l’électricité même après le coucher du soleil.' },
            { id: 'zellige', nom: 'Argile de Fès', lieu: 'Fès',
                texte: 'L’argile de Fès est cuite, émaillée puis taillée en petites formes géométriques : c’est le zellige.',
                saviez: 'Les maîtres artisans, les maâlems, assemblent les morceaux à l’envers, face colorée contre le sol, sans voir le dessin ! La frise de ce jeu s’inspire de leurs étoiles.' }
        ]
    };
    var EVENEMENTS = [
        { id: 'the', nom: 'Thé à la menthe', effet: 'rejoue', action: 'Rejouer',
            texte: 'Un thé bien chaud ! Rejoue immédiatement.' },
        { id: 'tempete', nom: 'Tempête de sable', effet: 'recule', valeur: 3, action: 'Reculer de 3 cases',
            texte: 'Le vent se lève : recule de 3 cases.' },
        { id: 'souk', nom: 'Souk de Marrakech', effet: 'echange', action: 'Aller au souk',
            texte: 'Tu marchandes bien ! Échange une de tes cartes avec un autre joueur.' },
        { id: 'train', nom: 'Train Al Boraq', effet: 'avance', valeur: 4, action: 'Avancer de 4 cases',
            texte: 'Tout le monde à bord ! Avance de 4 cases.' },
        { id: 'chaud', nom: 'Coup de chaud', effet: 'passe', action: 'Se mettre à l’ombre',
            texte: 'Il fait trop chaud pour marcher. Passe ton prochain tour.' },
        { id: 'riad', nom: 'Riad en fête', effet: 'bonus', valeur: 1, action: 'Faire la fête',
            texte: 'Repas en famille ! Gagne 1 point bonus.' }
    ];
    var SOUVENIRS = {
        marrakech: { id: 'tanjia', couleur: 'saveur', nom: 'Tanjia',
            texte: 'Le plat des Marrakchis ! La viande cuit tout doucement dans une jarre en terre, pendant des heures.',
            saviez: 'Autrefois, on déposait la jarre le matin dans les braises du four qui chauffe le hammam, et on la reprenait le soir. « Tanjia » est aussi le nom de la jarre.' },
        casablanca: { id: 'cornes', couleur: 'saveur', nom: 'Cornes de gazelle',
            texte: 'De petits croissants fourrés à la pâte d’amandes et parfumés à la fleur d’oranger.',
            saviez: 'En arabe, on les appelle « kaab el ghzal », ce qui veut dire « chevilles de gazelle ». On les sert avec le thé, les jours de fête.' },
        tanger: { id: 'chapeau', couleur: 'artisanat', nom: 'Chapeau des Jbala',
            texte: 'Un grand chapeau de paille décoré de pompons de laine colorés, porté dans les montagnes du Nord.',
            saviez: 'On l’appelle « chachia » ou « taraza ». Tressé en feuilles de palmier nain, il protège du soleil dans les champs du Rif.' },
        oujda: { id: 'karane', couleur: 'saveur', nom: 'Karane',
            texte: 'Un flan de pois chiches doré au four, que l’on mange tout chaud dans un morceau de pain.',
            saviez: 'C’est le casse-croûte préféré à Oujda. On le saupoudre de cumin et, pour les plus courageux, d’un peu de piment.' },
        fes: { id: 'cuir', couleur: 'artisanat', nom: 'Cuir de Fès',
            texte: 'Sacs, ceintures, babouches… À Fès, on travaille le cuir depuis près de mille ans.',
            saviez: 'Le mot « maroquinerie », l’art de travailler le cuir, vient du mot « Maroc » ! Dans les tanneries, les peaux sont teintes dans de grandes cuves de couleurs.' },
        merzouga: { id: 'madfouna', couleur: 'saveur', nom: 'Madfouna',
            texte: 'Un grand pain rond farci de viande, d’oignons et d’épices : la « pizza berbère » !',
            saviez: '« Madfouna » veut dire « enterrée » : dans le désert, on la fait cuire sous le sable chaud et les braises.' },
        zagora: { id: 'poterie', couleur: 'artisanat', nom: 'Poterie de Tamegroute',
            texte: 'Des bols et des plats d’un vert profond, fabriqués dans un village tout près de Zagora.',
            saviez: 'Leur couleur vient d’un émail qui devient vert à la cuisson. Chaque pièce sort du four un peu différente : aucune n’est pareille.' },
        tata: { id: 'panier', couleur: 'artisanat', nom: 'Paniers en palmier',
            texte: 'Dans les oasis, on tresse les feuilles de palmier pour fabriquer paniers, nattes et chapeaux.',
            saviez: 'Rien ne se perd dans le palmier-dattier : ses fruits se mangent, ses feuilles se tressent et son tronc sert de poutre pour les maisons.' },
        guelmim: { id: 'daraa', couleur: 'artisanat', nom: 'Daraâ bleue',
            texte: 'Le grand vêtement bleu des nomades du Sahara, ample et léger pour supporter la chaleur.',
            saviez: 'Sa teinture indigo déteignait autrefois sur la peau : c’est pour cela que l’on surnomme les nomades du désert les « hommes bleus ».' },
        laayoune: { id: 'the3', couleur: 'saveur', nom: 'Thé aux trois verres',
            texte: 'Au Sahara, on prépare le thé lentement, sur des braises, et on en sert trois verres à la suite.',
            saviez: 'On le verse de très haut, plusieurs fois, pour former une belle mousse. Le premier verre est fort, le deuxième plus doux, le troisième léger.' },
        dakhla: { id: 'huitres', couleur: 'saveur', nom: 'Huîtres de Dakhla',
            texte: 'Dans la lagune de Dakhla, on élève des huîtres que l’on déguste les pieds dans le sable.',
            saviez: 'L’eau de la lagune est très riche en nourriture : les huîtres y grandissent vite. À marée basse, on aperçoit les parcs où elles poussent.' },
        agadir: { id: 'fibule', couleur: 'artisanat', nom: 'Fibule en argent',
            texte: 'Un bijou amazigh en forme de triangle, qui servait à attacher les vêtements.',
            saviez: 'On l’appelle « tazerzit ». La ville de Tiznit, au sud d’Agadir, est la capitale marocaine des bijoux en argent.' }
    };
    var DARIJA = {
        marrakech: { ar: 'السلام عليكم', dit: 'Salam alikoum', sens: 'Bonjour (« que la paix soit sur vous »)' },
        casablanca: { ar: 'لاباس؟', dit: 'Labas ?', sens: 'Ça va ?' },
        tanger: { ar: 'مرحبا', dit: 'Marhba', sens: 'Bienvenue' },
        oujda: { ar: 'شكرا بزاف', dit: 'Choukran bzaf', sens: 'Merci beaucoup' },
        fes: { ar: 'بشحال هادا؟', dit: 'Bch-hal hada ?', sens: 'C’est combien ?' },
        merzouga: { ar: 'بسلامة', dit: 'Bslama', sens: 'Au revoir' },
        zagora: { ar: 'يالاه!', dit: 'Yallah !', sens: 'Allons-y !' },
        tata: { ar: 'عافاك', dit: 'Afak', sens: 'S’il te plaît' },
        guelmim: { ar: 'واحد أتاي عافاك', dit: 'Wahed atay, afak', sens: 'Un thé, s’il te plaît' },
        laayoune: { ar: 'واخا', dit: 'Wakha', sens: 'D’accord' },
        dakhla: { ar: 'زوين بزاف', dit: 'Zwin bzaf', sens: 'C’est très beau' },
        essaouira: { ar: 'الريح', dit: 'R-rih', sens: 'Le vent' },
        safi: { ar: 'صافي', dit: 'Safi', sens: 'C’est bon, ça suffit' },
        eljadida: { ar: 'العود', dit: 'L-aoud', sens: 'Le cheval' },
        rabat: { ar: 'صباح الخير', dit: 'Sbah lkhir', sens: 'Bonjour (le matin)' },
        larache: { ar: 'البحر', dit: 'Le-bhar', sens: 'La mer' },
        tetouan: { ar: 'سمح ليا', dit: 'Smeh liya', sens: 'Pardon, excuse-moi' },
        chefchaouen: { ar: 'شوية بشوية', dit: 'Chwiya b chwiya', sens: 'Petit à petit, doucement' },
        alhoceima: { ar: 'الحوت', dit: 'L-hout', sens: 'Le poisson' },
        nador: { ar: 'فين؟', dit: 'Fin ?', sens: 'Où ?' },
        taza: { ar: 'ماشي مشكل', dit: 'Machi mouchkil', sens: 'Pas de problème' },
        meknes: { ar: 'مسا الخير', dit: 'Msa lkhir', sens: 'Bonsoir' },
        ifrane: { ar: 'كاين البرد', dit: 'Kayn l-berd', sens: 'Il fait froid' },
        khenifra: { ar: 'الما', dit: 'L-ma', sens: 'L’eau' },
        benimellal: { ar: 'بنين', dit: 'Bnin', sens: 'Délicieux' },
        errachidia: { ar: 'التمر', dit: 'T-tmer', sens: 'Les dattes' },
        ouarzazate: { ar: 'الله يعاونك', dit: 'Allah yaawnek', sens: 'Bon courage (« que Dieu t’aide »)' },
        taroudant: { ar: 'تبارك الله عليك', dit: 'Tbarkallah alik', sens: 'Bravo' },
        tiznit: { ar: 'شحال؟', dit: 'Ch-hal ?', sens: 'Combien ?' },
        tantan: { ar: 'الجمل', dit: 'J-jmel', sens: 'Le dromadaire' },
        smara: { ar: 'الصحرا', dit: 'S-sahra', sens: 'Le désert' },
        agadir: { ar: 'بالصحة', dit: 'Bessaha', sens: 'Bon appétit' }
    };
    var REGLES = [
        { icone: 'soleil', titre: 'Le but', texte: 'Fais le tour du Maroc, découvre sa nature et récolte un maximum de points. Le plus malin des explorateurs gagne !' },
        { icone: 'riad', titre: 'Préparation', texte: 'Choisis de 2 à 4 explorateurs. Les quatre pioches sont mélangées pour toi et les pions partent de la ville de départ.' },
        { icone: 'chameau', titre: 'À ton tour', texte: 'Lance le dé et avance dans le sens des aiguilles d’une montre.' },
        { icone: 'arbre', titre: 'Cases colorées', texte: 'Verte : carte Flore. Orange : carte Faune. Violette : carte Ressource. Lis le texte à voix haute et garde la carte !' },
        { icone: 'the', titre: 'Case jaune', texte: 'Pioche une carte Événement et fais ce qu’elle dit tout de suite : thé, tempête de sable, train…' },
        { icone: 'voilier', titre: 'Villes', texte: 'Première fois dans une ville : +1 tampon (+1 point). Défi bonus : 10 secondes pour répondre. Réussi, il te fait gagner un souvenir de la ville, qui vaut 1 point de plus.' },
        { icone: 'safran', titre: 'Fin de partie', texte: 'Quand un joueur finit le tour (retour à la ville de départ), le tour de table se termine. Additionne cartes, tampons et points bonus : le plus gros total gagne.' },
        { icone: 'fennec', titre: 'Version enfants', texte: 'Sans points : gagne en premier celui qui a une carte de chaque couleur.' },
        { icone: 'train', titre: 'Jouer seul', texte: 'Choisis « Contre l’ordinateur » à l’accueil : il lance le dé et répond aux défis tout seul.' }
    ];
    var indexCartes = {};
    Object.keys(CARTES).forEach(function (coul) {
        CARTES[coul].forEach(function (c) { c.couleur = coul; c.cle = coul + '-' + c.id; indexCartes[c.cle] = c; });
    });
    Object.keys(SOUVENIRS).forEach(function (ville) {
        var c = SOUVENIRS[ville];
        c.ville = ville;
        c.cle = c.couleur + '-' + c.id;
        c.lieu = VILLES[ville].nom;
        indexCartes[c.cle] = c;
    });
    var indexEvenements = {};
    EVENEMENTS.forEach(function (e) { e.couleur = 'evenement'; e.cle = 'evenement-' + e.id; indexEvenements[e.id] = e; });
    function typo(s) {
        return String(s).replace(/ ([!?:;»])/g, ' $1').replace(/« /g, '« ');
    }
    TDM.donnees = {
        PIONS: PIONS, VILLES: VILLES, TRAJETS: TRAJETS, PARCOURS: PARCOURS, VOYAGES: VOYAGES, choisir: choisir, voyage: '',
        COULEURS: COULEURS, CARTES: CARTES, EVENEMENTS: EVENEMENTS, REGLES: REGLES, SOUVENIRS: SOUVENIRS, DARIJA: DARIJA,
        COLLECTION: ['flore', 'faune', 'ressource'],
        carte: function (cle) { return indexCartes[cle]; },
        evenement: function (id) { return indexEvenements[id]; },
        pion: function (id) { for (var i = 0; i < PIONS.length; i++)
            if (PIONS[i].id === id)
                return PIONS[i]; return PIONS[0]; },
        typo: typo
    };
    choisir('tour');
})();
