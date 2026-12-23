// Ürün kataloğu ve evin değiştirilebilir parçaları.
// url: 22.12.2026'daki web aramasında bulunan ürün/marka sayfası. url yoksa yalnızca mağaza araması sunulur.
// fiyat: o aramada sayfada görülen değer (değişebilir). Renk ve dokular ekrandaki yaklaşık karşılıklardır.
const V = 'https://www.vitra.com.tr/', K = 'https://www.kale.com.tr/', KC = 'https://www.koctas.com.tr/', IK = 'https://www.ikea.com.tr/', HB = 'https://www.hepsiburada.com/', BH = 'https://www.bauhaus.com.tr/', BM = 'https://www.bmigroup.com/tr/';
export const URUN = {};
const kume = (kat, taban, liste) => liste.forEach(([id, ad, marka, url, ara, d, fiyat, birim]) => { URUN[id] = { id, kat, ad, marka, url, ara: ara || `${marka} ${ad}`, d: { ...taban, ...d }, fiyat, birim }; });

kume('karo', { r: .32, g: 2, c3: '#b7b3ab', w: 60, h: 60 }, [
  ['k-calacatta', 'Marmori Calacatta beyaz 60×120 parlak', 'VitrA', V + 'karo-seramik-urunleri/60x120-marmori-fon-calacatta-beyaz-p-k947021flpr1vtsp', '', { pat: 'mermer', c1: '#f1efeb', c2: '#8d8a86', w: 120, h: 60, r: .07, c3: '#d9d6d0' }, 1339, 'm²'],
  ['k-calacatta-r9', 'Marmori Calacatta beyaz 60×120 yarı parlak R9', 'VitrA', V + 'karo-seramik-urunleri/60x120-marmori-fon-calacatta-beyaz-r9-p-k947021lpr01vtsp', '', { pat: 'mermer', c1: '#efede8', c2: '#96928c', w: 120, h: 60, r: .24, c3: '#d4d1ca' }, 1296, 'm²'],
  ['k-unique', 'Calacatta Unique parlak 60×120', 'Kale', K + 'calacatta-unique-parlak-porselen-karo-60x120-310100800844', '', { pat: 'mermer', c1: '#f3f1ec', c2: '#a58a66', w: 120, h: 60, r: .07, c3: '#dcd8cf' }],
  ['k-unique-mat', 'Calacatta Unique mat 60×120', 'Kale', K + 'calacatta-unique-mat-porselen-karo-60x120-310100700695', '', { pat: 'mermer', c1: '#efece6', c2: '#a18a6c', w: 120, h: 60, r: .5, c3: '#d8d4ca' }],
  ['k-siyahmermer', 'Siyah mermer görünümlü porselen 60×120', 'Çeşitli', null, 'siyah mermer görünümlü porselen karo 60x120 parlak', { pat: 'mermer', c1: '#1b1b1d', c2: '#c9c3b8', w: 120, h: 60, r: .08, c3: '#29292a' }],
  ['k-cement', 'Cement 2.0 mat cold gri 60×60', 'Kale', K + 'cement-20-mat-cold-gri-porselen-karo-60x60', '', { pat: 'beton', c1: '#a3a5a5', c2: '#878a8b', r: .62, c3: '#8b8c8b' }],
  ['k-urban', 'Urbancrete koyu gri 60×60', 'VitrA', 'https://online.vitra.com.tr/tr/urbancrete-60x60-koyu-gri-porselen-karo-p-k947086r0001vtec', '', { pat: 'beton', c1: '#6d6e6f', c2: '#525455', r: .66, c3: '#4b4c4c' }],
  ['k-basalt', 'Basaltina gri mat 60×120', 'Kale', K + 'urunler/basaltina-gri-mat-porselen-karo-60x120-310100700625', '', { pat: 'beton', c1: '#7f807e', c2: '#6a6b69', w: 120, h: 60, r: .58, c3: '#666765' }],
  ['k-forte', 'Forte gri mat 60×120', 'Kale', K + 'int-en/forte-grey-matte-porcelain-tile-60x120', '', { pat: 'beton', c1: '#b4b2ad', c2: '#9b9994', w: 120, h: 60, r: .6, c3: '#96948f' }],
  ['k-travertino', 'Viva Travertino mat bej 60×120', 'Kale', K + 'viva-travertino-mat-bej-porselen-karo-60x120', '', { pat: 'traverten', c1: '#dccdb4', c2: '#bda484', w: 120, h: 60, r: .55, c3: '#c3b295' }],
  ['k-lightstone', 'Lightstone traverten açık krem 60×120 R10A', 'VitrA', V + 'karo-seramik-urunleri/60x120-lightstone-fon-traverten-acik-krem-r10a-p-k952252r0001vtsp', '', { pat: 'traverten', c1: '#e6dcc9', c2: '#cdbda1', w: 120, h: 60, r: .58, c3: '#cfc2aa' }],
  ['k-lightbeyaz', 'Lightstone traverten beyaz 60×120 R10A', 'VitrA', V + 'karo-seramik-urunleri/60x120-lightstone-fon-traverten-beyaz-r10a-p-k952054r0001vtsp', '', { pat: 'traverten', c1: '#ebe7df', c2: '#d5cfc3', w: 120, h: 60, r: .58, c3: '#d3cdc2' }],
  ['k-woodceviz', 'Woodart ceviz 20×120 R10A', 'VitrA', V + 'karo-seramik-urunleri/20x120-woodart-fon-ceviz-r10a-p-k953500r0001vte0', '', { pat: 'parke', c1: '#8a6242', c2: '#55371f', w: 120, h: 20, ofs: -1, r: .5, c3: '#5e4632' }, 1456, 'm²'],
  ['k-woodmese', 'Woodart meşe 20×120 R10A', 'VitrA', V + 'karo-seramik-urunleri/20x120-woodart-fon-mese-r10a-p-k953233r0001vte0', '', { pat: 'parke', c1: '#c7a67c', c2: '#9c7850', w: 120, h: 20, ofs: -1, r: .5, c3: '#97795a' }, 1573, 'm²'],
  ['k-terrazzo', 'Terrazzo görünümlü porselen 60×60', 'Çeşitli', null, 'terrazzo porselen karo 60x60', { pat: 'kuvars', c1: '#e4e0d8', c2: '#6f5a4c', w: 60, h: 60, ince: 1, r: .35 }],
]);
kume('duvarkaro', { r: .1, g: 2, c3: '#d8d6d0', w: 30, h: 10, ofs: .5, pat: 'sirli' }, [
  ['d-metro', 'Metro duvar seramiği beyaz 10×30', 'Ege Seramik', BH + 'ege-seramik-10x30-cm-metro-duvar-seramigi-beyaz-61224384', '', { c1: '#f4f3ef', c2: '#e6e4de' }],
  ['d-miniworx', 'Miniworx metro beyaz 10×30', 'VitrA', V + 'karo-seramik-urunleri/10x30-miniworx-metro-fon-beyaz-ral-9016-beyaz-p-k94529000001vte0', '', { c1: '#f6f6f3', c2: '#efefec', c3: '#a9a8a4' }],
  ['d-zumrut', 'Homemade-X zümrüt yeşil 10×30', 'VitrA', V + 'karo-seramik-urunleri/10x30-homemade-x-fon-zumrut-yesil-p-k94630700001vte1', '', { c1: '#1f6a50', c2: '#0c4233', c3: '#c9c6bd', r: .08 }, 2869, 'm²'],
  ['d-biskuvi', 'Miniatile metro bisküvi 10×30', 'Kale', K + 'urunler/miniatile-parlak-metro-biskuvi-duvar-karosu-310100203546', '', { c1: '#ddcdb2', c2: '#cfbc9d' }],
  ['d-windsor', 'Miniatile Windsor parlak beyaz 10×30', 'Kale', K + 'miniatile-parlak-beyaz-windsor-duvar-karosu-10x30', '', { c1: '#f2f1ed', c2: '#eae8e2', ofs: 0 }],
  ['d-lacivert', 'Sırlı metro karo lacivert', 'Çeşitli', null, 'lacivert metro karo duvar seramiği', { c1: '#24375c', c2: '#152340' }],
  ['d-terra', 'Zellige terakota 10×10', 'Çeşitli', null, 'terakota zellige duvar karosu 10x10', { c1: '#c0694a', c2: '#99482f', w: 10, h: 10, ofs: 0, c3: '#d3c4b2' }],
  ['d-mozaik', 'Cam mozaik ada çayı 2,5×2,5', 'Çeşitli', null, 'cam mozaik yeşil 2,5x2,5 banyo', { pat: 'mozaik', c1: '#a9bda8', c2: '#6f8c78', w: 2.5, h: 2.5, ofs: 0, g: 2 }],
]);
kume('parke', { pat: 'parke', r: .42, g: .8, ofs: -1, w: 120, h: 19.2, c3: '#4a3726' }, [
  ['p-kristal', 'Klasik Kristal Meşe 645 laminat 8 mm', 'Çamsan', KC + 'camsan-laminant-parke-8mm-klasik-kristal-mese-645/p/5000542688', '', { c1: '#cdb18a', c2: '#a7835a', c3: '#80623f' }, 447.14, 'm²'],
  ['p-elegant', 'Klasik Elegant Meşe 555 laminat 8 mm', 'Çamsan', KC + 'camsan-laminant-parke-8mm-klasik-elegant-mese-555/p/5000542664', '', { c1: '#b9956a', c2: '#8d6841' }],
  ['p-pera', 'Klasik Pera Meşe 714 laminat 8 mm', 'Çamsan', KC + 'camsan-laminant-parke-8mm-klasik-pera-mese-714/p/5000542690', '', { c1: '#a89581', c2: '#7f6d5a' }],
  ['p-silver', 'Silver Meşe laminat 8 mm', 'Çamsan', KC + 'camsan-silver-mese-8mm-laminant-parke/p/5000164745', '', { c1: '#bdb5aa', c2: '#968d82', c3: '#6d665d' }],
  ['p-karya', 'Karya Meşe laminat 8 mm', 'Çamsan', KC + 'camsan-karya-mese-8mm-laminant-parke/p/5000164749', '', { c1: '#94693f', c2: '#664422' }],
  ['p-yildiz', 'Meşe T_333 TerraClick 8 mm', 'Yıldız Entegre', 'https://www.yildizentegre.com/tr/urun/mese-t-333', '', { c1: '#d6bd98', c2: '#b39168', c3: '#8d7150' }],
  ['p-bvt', 'Balıksırtı lamine meşe 14 mm (60×12)', 'BVT Parke', KC + 'bvt-parke-dogal-ahsap-lamine-kahverengi-baliksirti-mese-parke-natural-standart-cilali/p/5001282970', '', { pat: 'baliksirti', c1: '#c39b69', c2: '#946c41', w: 60, h: 12 }, 2922.22, 'm²'],
  ['p-balkan', 'Balıksırtı Balkan Meşe laminat 10 mm', 'Çamsan', KC + 'camsan-baliksirti-laminant-parke-10mm-diamond-seri-balkan-mese/p/5000737744', '', { pat: 'baliksirti', c1: '#d0b48c', c2: '#a8865d', w: 60, h: 12 }],
  ['p-ceviz', 'Amerikan ceviz lamine parke', 'Çeşitli', null, 'amerikan ceviz lamine parke', { c1: '#6d482d', c2: '#3f2617', w: 150, h: 19 }],
]);
kume('icboya', { pat: 'duz', r: .72 }, [
  ['b-kirikbeyaz', 'Momento Silan ipeksi mat, kırık beyaz', 'Filli Boya', 'https://www.filliboya.com/urun/momento-silan', '', { c1: '#efece5' }],
  ['b-beyaz', 'Silikonlu İpek Mat, beyaz', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/silikonlu-i%CC%87pek-mat', '', { c1: '#f7f7f5' }],
  ['b-bej', 'Momento Silan, sıcak bej', 'Filli Boya', 'https://www.filliboya.com/urun/momento-silan', '', { c1: '#dccfbb' }],
  ['b-gri', 'Silikonlu Mat, inci gri', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/silikonlu-mat', '', { c1: '#c9cac8', r: .85 }],
  ['b-adacayi', 'Momento Silan, ada çayı', 'Filli Boya', 'https://www.filliboya.com/urun/momento-silan', '', { c1: '#a9b39c' }],
  ['b-antrasit', 'Silikonlu Mat, antrasit', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/silikonlu-mat', '', { c1: '#3a3f43', r: .85 }],
  ['b-petrol', 'Fit Silikonlu İpek Mat, petrol', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/fit-silikonlu-i%CC%87pek-mat', '', { c1: '#24505a' }],
  ['b-terakota', 'Momento Silan, terakota', 'Filli Boya', 'https://www.filliboya.com/urun/momento-silan', '', { c1: '#b9694c' }],
  ['b-kidspudra', 'Momento Life Kids, pudra pembe', 'Filli Boya', 'https://www.filliboya.com/urun/momento-life-kids', '', { c1: '#e6bfb8' }],
  ['b-kidsmavi', 'Momento Life Kids, puslu mavi', 'Filli Boya', 'https://www.filliboya.com/urun/momento-life-kids', '', { c1: '#7f9fb5' }],
  ['b-kidskrem', 'Momento Life Kids, krem', 'Filli Boya', 'https://www.filliboya.com/urun/momento-life-kids', '', { c1: '#f3eee4' }],
  ['b-kidsnane', 'Momento Life Kids, nane', 'Filli Boya', 'https://www.filliboya.com/urun/momento-life-kids', '', { c1: '#b5d0c0' }],
  ['b-hijyen', 'Antibakteriyel Hijyen, beyaz', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/antibakteriyel-hijyen', '', { c1: '#f6f6f3' }],
  ['b-kum', 'Dekoratif sıva efekti, kum', 'Çeşitli', null, 'dekoratif iç cephe boyası sıva efekti kum beji', { pat: 'siva', c1: '#d6c9b3', r: .9 }],
]);
kume('discephe', { pat: 'tirtil', r: .92 }, [
  ['c-grenbeyaz', 'Expert Silikonlu Grenli kaplama, beyaz', 'Filli Boya', 'https://www.filliboya.com/urun/expert-silikonlu-grenli-dis-cephe-kaplamasi', '', { c1: '#edeae3' }],
  ['c-krem', 'A1 Silikonlu Grenli, krem', 'Polisan', 'https://www.polisan.com.tr/a1-silikonlu-grenli_p167', '', { c1: '#e2d6bf' }],
  ['c-gri', 'Akrikor Silikonlu+Akrilik Grenli, açık gri', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/akrikor-silikonlu-akrilik-grenli', '', { c1: '#b9bbba' }],
  ['c-antrasit', 'Akrikor Silikonlu+Akrilik Grenli, antrasit', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/akrikor-silikonlu-akrilik-grenli', '', { c1: '#3b4044' }],
  ['c-duz', 'Protect Silikonlu Flat, beyaz (düz)', 'Marshall', 'https://www.marshallboya.com/tr/products-listing/protect-silikonlu-flat', '', { pat: 'siva', c1: '#f0eeea' }],
  ['c-toprak', 'Grenli kaplama, toprak', 'Polisan', 'https://www.polisan.com.tr/a1-silikonlu-grenli_p167', '', { c1: '#a9805f' }],
  ['c-mesekomp', 'Açık meşe kompozit cephe levhası', 'Hakel', HB + 'hakel-acik-mese-kompozit-levha-alikobant-dis-cephe-kaplama-pm-HBC000037I4S8', '', { pat: 'lambri', c1: '#bd8f5c', c2: '#8a6036', w: 240, h: 14, g: 8, ofs: -1, r: .55 }],
  ['c-cevizkomp', 'Koyu ceviz kompozit cephe levhası', 'Hakel', HB + 'hakel-koyu-ceviz-kompozit-levha-alikobant-dis-cephe-kaplama-ahsap-desen-kompozit-p-hbcv00004brso7', '', { pat: 'lambri', c1: '#6f4528', c2: '#432613', w: 240, h: 14, g: 8, ofs: -1, r: .55 }],
]);
kume('tas', { pat: 'tas', r: .9, w: 60, h: 14, g: 7, c3: '#8d877d' }, [
  ['t-traverten', 'Bej traverten doğal patlatma taş', 'Polen Stone', HB + 'polen-stone-bej-traverten-dogal-patlatma-duvar-kaplama-tasi-fileli-pm-HBC00007TO7GM', '', { c1: '#d9c6a4', c2: '#a88d68', c3: '#8f8067', h: 8, w: 50, g: 2 }],
  ['t-mugla', 'Muğla doğal patlatma taş', 'Silver Stone', 'https://urun.n11.com/duvar-kaplama/silver-stone-dogal-patlatma-tas-mugla-duvar-kaplama-tasi-P254110655', '', { c1: '#d5d3cd', c2: '#9b9a96' }],
  ['t-bazalt', 'Koyu gri bazalt kaplama', 'Çeşitli', null, 'bazalt taş duvar kaplama', { c1: '#6b6d6e', c2: '#3d3f41', c3: '#333537' }],
  ['t-beton', 'Beton blok, taş desenli (fotoğraftaki komşu duvar)', 'Çeşitli', null, 'taş desenli beton bahçe duvarı bloğu', { c1: '#bdbab2', c2: '#98958d', w: 80, h: 20, g: 6, c3: '#83817a' }],
  ['t-tugla', 'Kültür tuğlası kırmızı', 'Çeşitli', null, 'kültür tuğlası duvar kaplama kırmızı', { pat: 'tugla', c1: '#b5633f', c2: '#7d3a24', w: 22, h: 7, g: 10, ofs: .5, c3: '#b9b0a2' }],
]);
kume('cati', { pat: 'kiremit', r: .78, w: 30, h: 34, g: 1, hk: 1 }, [
  ['r-magma', 'Akdeniz kiremit, magma gri', 'Braas', BM + 'urunler-ve-cozumler/products/braas/braas-kiremit-akdeniz', '', { c1: '#4a4d50', c2: '#35383b', geo: 'kiremit' }],
  ['r-toprak', 'Akdeniz kiremit, toprak', 'Braas', BM + 'p/braas-kiremit-akdeniz-toprak-evolution-innotech-beton-796921754/', '', { c1: '#8d4a31', c2: '#6b3322', geo: 'kiremit' }],
  ['r-diva', 'Diva kiremit, Anadolu Güneşi', 'Braas', BM + 'p/braas-kiremit-diva-anadolu-g%C3%BCne%C5%9Fi-portakal-kabu%C4%9Fu-beton-1734625987/', '', { c1: '#bf6638', c2: '#97472a', geo: 'kiremit' }],
  ['r-singil', 'Asfalt şıngıl antrasit', 'Koçtaş kategorisi', KC + 'insaat-ve-izolasyon/cati-kaplama-malzemeleri/c/100004004', 'şıngıl antrasit çatı', { pat: 'singil', c1: '#4a4c4f', c2: '#2c2e31', w: 16, h: 14, ofs: -1, r: .95, geo: 'duz' }],
  ['r-kenet', 'Kenetli metal çatı antrasit', 'Çeşitli', null, 'kenetli çatı kaplama alüminyum antrasit', { pat: 'kenet', c1: '#3a3f44', r: .38, met: .7, geo: 'kenet' }],
  ['r-sandvic', 'Sandviç panel (mevcut çatı levhası), açık gri', 'Çeşitli', null, 'çatı sandviç panel açık gri', { pat: 'kenet', c1: '#c3c6c7', r: .42, met: .3, geo: 'kenet' }],
]);
const metal = (r, met, o) => ({ pat: 'duz', r, met, ...o });
kume('dograma', { pat: 'duz', r: .42 }, [
  ['w-antrasit', 'Kaleido Color antrasit gri (RAL 7016)', 'REHAU', 'https://window.rehau.com/tr-tr/gri-pencereler', '', { c1: '#373f43' }],
  ['w-beyaz', 'Safir 76 pencere/kapı, beyaz', 'Winsa', 'https://winsa.com.tr/tr/urundetay/pencere-ve-kapi-sistemleri/safir-', '', { c1: '#f0f0ee' }],
  ['w-siyah', 'Kaleido Color mat siyah', 'REHAU', 'https://window.rehau.com/tr-tr/kaleido-color/kaleido-color-designs', '', { c1: '#17181a', r: .55 }],
  ['w-altinmese', 'Altın meşe folyolu PVC', 'Egepen', 'https://www.egepen.com.tr/surme-sistemi-129', 'altın meşe pvc pencere', { pat: 'ahsap', c1: '#a8703a', c2: '#74451d', r: .5 }],
  ['w-alu', 'Eloksallı alüminyum doğrama', 'Çeşitli', null, 'alüminyum sürme doğrama ısı yalıtımlı', { pat: 'metal', c1: '#b6b9bb', r: .32, met: .9 }],
]);
kume('cam', { pat: 'cam', r: .02 }, [
  ['g-standart', 'Isıcam K standart, nötr', 'Şişecam', 'https://www.isicam.com.tr/tr/urunler/profesyoneller-icin-urun-katalogu/isicam-k-standart', '', { c1: '#dfeae6', op: .1 }],
  ['g-solar7040', 'Solar Low-E nötral 70/40', 'Şişecam', 'https://duzcam.sisecam.com/tr/mimari-camlar/profesyoneller-icin-urun-katalogu/sisecam-solar-low-e-cam', '', { c1: '#a9bfc0', op: .22 }],
  ['g-solar5025', 'Solar Low-E nötral 50/25', 'Şişecam', 'https://duzcam.sisecam.com/tr/mimari-camlar/profesyoneller-icin-urun-katalogu/sisecam-solar-low-e-cam', '', { c1: '#5f7a80', op: .42 }],
  ['g-fume', 'Füme cam', 'Çeşitli', null, 'füme ısıcam', { c1: '#33383a', op: .5 }],
  ['g-buzlu', 'Buzlu cam (kumlamalı)', 'Çeşitli', null, 'buzlu cam satine', { c1: '#f2f6f5', op: .72, r: .6 }],
  ['g-akustik', 'Isıcam K AL akustik lamine', 'Şişecam', 'https://www.isicam.com.tr/tr/urunler/profesyoneller-icin-urun-katalogu/isicam-k-al-standart', '', { c1: '#d3e4de', op: .13 }],
]);
kume('tezgah', { pat: 'mermer', w: 300, h: 150, g: 0, r: .12, c3: '#ffffff' }, [
  ['z-fairy', 'Fairy White kuvars', 'Belenco', 'https://www.belenco.com/urun-detay/1010/belenco_classic/1021/fairy_white.aspx', '', { c1: '#f1f0ec', c2: '#a7a5a1' }],
  ['z-perla', 'Perla kuvars', 'Belenco', 'https://www.belenco.com/urun-detay/1007/belenco-pure/1033/perla.aspx', '', { c1: '#eae6dd', c2: '#b9ab95' }],
  ['z-kashmera', 'Kashmera White kuvars', 'Belenco', 'https://www.belenco.com/urun-detay/1007/belenco_pure/1029/kashmera_white.aspx', '', { c1: '#efede9', c2: '#c4bdb2' }],
  ['z-montana', 'Montana kuvars', 'Belenco', 'https://www.belenco.com/urun-detay/1009/belenco_loft/1018/montana.aspx', '', { pat: 'beton', c1: '#77736e', c2: '#5a5652', r: .35 }],
  ['z-siyah', 'Siyah granit', 'Çeşitli', null, 'siyah granit mutfak tezgahı', { pat: 'kuvars', ince: 1, c1: '#17181a', c2: '#6f7376', w: 60, h: 60 }],
  ['z-masif', 'Masif meşe tezgah', 'Çeşitli', null, 'masif meşe mutfak tezgahı', { pat: 'ahsap', c1: '#c0935f', c2: '#8f6538', r: .45 }],
]);
kume('dolap', { pat: 'duz', r: .5 }, [
  ['o-antrasit', 'METOD / NICKEBO mat antrasit', 'IKEA', IK + 'urun/metod-nickebo-mat-antrasit-80x60-cm-kapakli-alt-dolap-19498877', '', { c1: '#3b3d3e', r: .7 }],
  ['o-forsbacka', 'METOD / FORSBACKA meşe', 'IKEA', IK + 'urun/metod-forsbacka-mese-60x60x200-cm-mutfak-boy-dolabi-89509410', '', { pat: 'ahsap', c1: '#c7a273', c2: '#9b7648', r: .52 }],
  ['o-ringhult', 'METOD / RINGHULT parlak beyaz', 'IKEA', IK + 'urun/metod-ringhult-beyaz-60x60-cm-kapakli-alt-dolap-99466636', '', { c1: '#f3f3f1', r: .1 }],
  ['o-stensund', 'METOD / STENSUND beyaz', 'IKEA', IK + 'urun/metod-stensund-beyaz-40x37-cm-kapakli-alt-dolap-79454837', '', { c1: '#efeeea', r: .55 }],
  ['o-ceviz', 'Ceviz kaplama kapak', 'Çeşitli', null, 'ceviz kaplama mdf dolap kapağı', { pat: 'ahsap', c1: '#7c5232', c2: '#4a2d19', r: .48 }],
  ['o-yesil', 'Mat lake, koyu yeşil', 'Çeşitli', null, 'mat lake mutfak dolabı koyu yeşil', { c1: '#2f4438', r: .6 }],
  ['o-kasmir', 'Mat lake, kaşmir', 'Çeşitli', null, 'mat lake dolap kaşmir', { c1: '#cbbda8', r: .6 }],
]);
kume('kapi', { pat: 'duz', r: .45 }, [
  ['e-liv', 'Antrasit detaylı modern villa kapısı 210×110', 'LİV Concept', KC + 'liv-concept-antrasit-detayli-modern-villa-kapisi-210x110/p/5003054104', '', { pat: 'ahsap', c1: '#7d5638', c2: '#4b2f1c', r: .5 }, 25999, 'adet'],
  ['e-tezdoor', 'Antrasit çelik villa kapısı', 'Tezdoor', KC + 'tezdoor-antrasit-renk-celik-kapi-villa-celik-kapi-daire-kapisi-sac-kapi-yagmura-dayanikli-kapi/p/1000633054', '', { c1: '#34393d' }, 65000, 'adet'],
  ['e-kompozit', 'Kompozit dış cephe çelik kapı', 'Tezdoor', KC + 'tezdoor-kompozit-dis-cephe-celik-kapi-villa-kapisi-kale-kilitli/p/5002158515', '', { pat: 'ahsap', c1: '#5a3a24', c2: '#331e11', r: .4 }],
  ['e-beyazlake', 'Beyaz lake kapı', 'Çeşitli', null, 'beyaz lake iç kapı', { c1: '#f1f0ec', r: .35 }],
  ['e-mese', 'Meşe kaplama kapı', 'Çeşitli', null, 'meşe kaplama iç oda kapısı', { pat: 'ahsap', c1: '#c4a072', c2: '#997447', r: .5 }],
  ['e-siyah', 'Mat siyah kapı', 'Çeşitli', null, 'mat siyah iç oda kapısı', { c1: '#1d1e20', r: .6 }],
]);
kume('metal', { pat: 'duz', r: .3, met: 1 }, [
  ['m-siyah', 'Mat siyah', 'Doğanlar Kapı Kolları', KC + 'doganlar-kapi-kollari-doganlar-pera-lux-kare-rozetli-kapi-kolu-mat-siyah-oda/p/5001814148', 'mat siyah', { c1: '#1c1d1f', r: .5, met: .4 }],
  ['m-krom', 'Parlak krom', 'Çeşitli', null, 'krom', { c1: '#d9dcde', r: .06 }],
  ['m-inox', 'Fırçalı paslanmaz (inox)', 'Çeşitli', null, 'paslanmaz inox satine', { pat: 'metal', c1: '#b9babb', r: .32 }],
  ['m-pirinc', 'Fırçalı pirinç', 'Çeşitli', null, 'fırçalı pirinç altın', { pat: 'metal', c1: '#c2974f', r: .28 }],
  ['m-bakir', 'Bakır', 'Çeşitli', null, 'bakır renk', { c1: '#b8704a', r: .25 }],
  ['m-antrasit', 'Elektrostatik antrasit', 'Çeşitli', null, 'elektrostatik toz boya antrasit', { c1: '#363c41', r: .48, met: .3 }],
  ['m-beyaz', 'Elektrostatik beyaz', 'Çeşitli', null, 'elektrostatik toz boya beyaz', { c1: '#efefec', r: .45, met: .05 }],
]);
kume('batarya', { pat: 'duz', r: .3, met: 1 }, [
  ['a-root', 'Root Round yüksek lavabo bataryası mat siyah', 'Artema', V + 'tek-armatur-delikli-lavabo-bataryalari/root-round-lavabo-bataryasi-mat-siyah-p-a4270636', '', { c1: '#1a1b1d', r: .5, met: .4 }, 11710, 'adet'],
  ['a-minimax', 'Minimax Round lavabo bataryası mat siyah', 'VitrA', V + 'tek-armatur-delikli-lavabo-bataryalari/minimax-round-lavabo-bataryasi-mat-siyah-p-a4353236enr', '', { c1: '#222325', r: .55, met: .4 }],
  ['a-krom', 'Krom batarya', 'Çeşitli', null, 'krom lavabo bataryası', { c1: '#dcdfe1', r: .05 }],
  ['a-pirinc', 'Fırçalı altın batarya', 'Çeşitli', null, 'fırçalı altın lavabo bataryası', { pat: 'metal', c1: '#c49a55', r: .25 }],
]);
kume('vida', { pat: 'duz', r: .3, met: 1 }, [
  ['v-spax', 'Havşa vida A2 paslanmaz 5×50', 'SPAX', BH + 'spax-havsa-vida-a2-paslanmaz-5x50-10073554', '', { c1: '#cfd1d2', r: .25 }],
  ['v-spax35', 'Havşa vida paslanmaz 3,5×35', 'SPAX', BH + 'spax-havsa-vida-paslanma-35x35-10073465', '', { c1: '#c4c7c9', r: .3 }],
  ['v-galvaniz', 'Başsız çivi 32 mm galvanizli', 'Bosch', KC + 'bosch-bassiz-civi-32mm-galvenizli-2000-adet/p/5000685903', '', { c1: '#a3a9ad', r: .45 }],
  ['v-adilon', 'Mat başsız çivi 12×40 mm', 'Adilon', BH + 'adilon-civi-mat-bassiz-12x40-mm-61040465', '', { c1: '#8f9599', r: .55 }],
  ['v-torex', 'Başsız tel çivi mat', 'Torex', KC + 'torex-bassiz-tel-civi-mat/p/1000182998', '', { c1: '#7f8487', r: .6 }],
  ['v-siyah', 'Siyah fosfat vida', 'Çeşitli', null, 'siyah fosfat vida', { c1: '#1f2022', r: .6, met: .5 }],
  ['v-pirinc', 'Pirinç vida / çivi', 'Çeşitli', null, 'pirinç vida', { c1: '#c39a4e', r: .28 }],
]);
kume('kumas', { pat: 'kumas', r: .95 }, [
  ['f-kivik', 'KIVIK hillared bej (kanepe)', 'IKEA', IK + 'urun/kivik-hillared-bej-3-lu-kanepe-59484680', '', { c1: '#c9bba4', c2: '#a89a83' }, 24499, 'adet'],
  ['f-soderhamn', 'SÖDERHAMN gunnared bej (kanepe)', 'IKEA', IK + 'urun/soderhamn-gunnared-bej-3-lu-kanepe-79305423', '', { c1: '#d8cbb5', c2: '#b8a98f' }],
  ['f-idanas', 'IDANÄS gunnared koyu gri (karyola)', 'IKEA', IK + 'urun/idanas-gunnared-koyu-gri-180x200-cm-cift-kisilik-karyola-90458947', '', { c1: '#5f6163', c2: '#45474a' }, 45499, 'adet'],
  ['f-gladstad', 'GLADSTAD açık gri (karyola)', 'IKEA', IK + 'p80490453', '', { c1: '#b4b4b0', c2: '#92928e' }, 22999, 'adet'],
  ['f-keten', 'Keten, kırık beyaz', 'Çeşitli', null, 'keten kırık beyaz', { c1: '#eae4d8', c2: '#d6cdbc' }],
  ['f-petrol', 'Döşemelik kumaş, petrol', 'Çeşitli', null, 'döşemelik kumaş petrol yeşili', { c1: '#2b5a62', c2: '#1c4048' }],
  ['f-hardal', 'Döşemelik kumaş, hardal', 'Çeşitli', null, 'döşemelik kumaş hardal', { c1: '#c4933a', c2: '#a17526' }],
  ['f-kiremit', 'Döşemelik kumaş, kiremit', 'Çeşitli', null, 'döşemelik kumaş kiremit rengi', { c1: '#b05c3c', c2: '#8d432a' }],
  ['f-pudra', 'Pamuk çocuk nevresimi, gül kurusu', 'Çeşitli', null, 'pamuk çocuk nevresim takımı gül kurusu', { c1: '#c98a86', c2: '#b07470' }],
  ['f-lila', 'Pamuk çocuk nevresimi, lila', 'Çeşitli', null, 'pamuk çocuk nevresim takımı lila', { c1: '#b7a3c9', c2: '#9b86b0' }],
  ['f-mavi', 'Pamuk çocuk nevresimi, lacivert', 'Çeşitli', null, 'pamuk çocuk nevresim takımı lacivert', { c1: '#38567a', c2: '#29415e' }],
  ['f-beyazpamuk', 'Pamuk saten, beyaz', 'Çeşitli', null, 'pamuk saten nevresim beyaz', { c1: '#f4f3f0', c2: '#e6e4de' }],
]);
kume('hali', { pat: 'hali', r: 1 }, [
  ['h-krem', 'Yün dokuma halı, krem', 'Çeşitli', null, 'yün dokuma halı krem 200x300', { c1: '#e2d9c8', c2: '#c5b9a3' }],
  ['h-barndrom', 'BARNDRÖM pembe çocuk halısı 133×160', 'IKEA', IK + 'en/product/barndrom-pink-133x160-cm-kids-rug-80548208', '', { c1: '#e3b3b1', c2: '#cd9795' }],
  ['h-aftonsparv', 'AFTONSPARV mavi çocuk halısı 133 cm', 'IKEA', IK + 'urun/aftonsparv-mavi-133-cm-cocuk-halisi-70554054', '', { c1: '#4c6f98', c2: '#36547a' }, 1399, 'adet'],
  ['h-gri', 'Dokuma halı, gri', 'Çeşitli', null, 'dokuma halı gri 200x300', { c1: '#a7a6a2', c2: '#7f7e7a' }],
  ['h-jut', 'Jüt halı, doğal', 'Çeşitli', null, 'jüt halı doğal 200x300', { c1: '#bfa27a', c2: '#947650' }],
  ['h-kiremit', 'Dokuma halı, kiremit', 'Çeşitli', null, 'kilim halı kiremit rengi', { c1: '#b2664a', c2: '#83402b' }],
]);
kume('mobilya', { pat: 'ahsap', r: .48 }, [
  ['y-morby', 'MÖRBYLÅNGA meşe kaplama kahverengi 220×100', 'IKEA', IK + 'urun/morbylanga-mese-kaplama-kahverengi-6-8-kisilik-yemek-masasi-20293766', '', { c1: '#a9794d', c2: '#74502f' }, 55999, 'adet'],
  ['y-ekedalen', 'EKEDALEN meşe açılır masa', 'IKEA', IK + 'urun/ekedalen-mese-4-6-kisilik-acilir-yemek-masasi-70340812', '', { c1: '#cda877', c2: '#a37d4d' }, 11499, 'adet'],
  ['y-danderyd', 'DANDERYD beyaz-meşe kaplama 180×90', 'IKEA', IK + 'urun/danderyd-beyaz-mese-kaplama-180x90-cm-yemek-masasi-20516130', '', { c1: '#dcc7a4', c2: '#bfa47a' }, 20999, 'adet'],
  ['y-ceviz', 'Ceviz kaplama', 'Çeşitli', null, 'ceviz mobilya', { c1: '#744b2e', c2: '#452916' }],
  ['y-siyah', 'Siyah meşe', 'Çeşitli', null, 'siyah meşe mobilya', { c1: '#2a2725', c2: '#161413' }],
  ['y-beyaz', 'Beyaz lake', 'Çeşitli', null, 'beyaz lake mobilya', { pat: 'duz', c1: '#f0efec', r: .35 }],
]);
kume('cocukyatak', { pat: 'duz', r: .45 }, [
  ['cy-tulip', 'Montessori karyola beyaz 90×190', 'Tulip Life', HB + 'tulip-life-montessori-karyola-beyaz-90-x-190-cm-yatak-uyumlu-cocuk-yatagi-207-pm-HBC000017USF6', '', { c1: '#f3f2ee' }, 4650, 'adet'],
  ['cy-kosk', 'Çatılı ahşap Montessori yatak 90×190', 'Köşk Mobilya', HB + '90x190-catili-montessori-yatak-ahsap-karyola-pm-HBC000023V3RZ', '', { pat: 'ahsap', c1: '#d9bc8e', c2: '#b8935f' }, 5691, 'adet'],
  ['cy-sundvik', 'SUNDVIK/LURÖY uzayan karyola 80×200, beyaz', 'IKEA', IK + 'p49046068', '', { c1: '#f1f0ec' }, 12099, 'adet'],
  ['cy-minnen', 'MINNEN uzayan karyola 80×200, beyaz', 'IKEA', IK + 'urun/minnen-beyaz-80x200-cm-uzayabilen-cocuk-karyolasi-90304238', '', { c1: '#efefec', r: .35 }, 7499, 'adet'],
]);
kume('cocukmob', { pat: 'duz', r: .45 }, [
  ['cm-smastad', 'PLATSA/SMÅSTAD çocuk gardırobu 60×57×181, beyaz', 'IKEA', IK + 'urun/platsa-smastad-beyaz-60x57x181-cm-cocuk-gardirobu-89428310', '', { c1: '#f3f2ef' }],
  ['cm-trofast', 'TROFAST oyuncak saklama ünitesi 99×44×94, beyaz', 'IKEA', IK + 'urun/trofast-beyaz-99x44x94-cm-saklama-unitesi-29042877', '', { c1: '#f4f4f2', r: .4 }],
  ['cm-mese', 'Meşe desenli çocuk mobilyası', 'Çeşitli', null, 'meşe çocuk odası gardırop', { pat: 'ahsap', c1: '#d2b387', c2: '#ab875a' }],
]);
kume('oyuncak', { pat: 'duz', r: .55 }, [
  ['ck-hardal', 'Hardal sarısı', 'Çeşitli', null, 'ahşap oyuncak hardal sarı', { c1: '#dba63f' }],
  ['ck-mercan', 'Mercan kırmızı', 'Çeşitli', null, 'ahşap oyuncak kırmızı', { c1: '#cf5f49' }],
  ['ck-nane', 'Nane yeşili', 'Çeşitli', null, 'ahşap oyuncak yeşil', { c1: '#8fbba4' }],
  ['ck-ahsap', 'Doğal ahşap', 'Çeşitli', null, 'doğal ahşap oyuncak', { pat: 'ahsap', c1: '#d6b98c', c2: '#b18c5c' }],
]);
kume('lamba', { pat: 'duz', r: .45 }, [
  ['l-skurup', 'SKURUP siyah 38 cm sarkıt', 'IKEA', IK + 'urun/skurup-siyah-38-cm-sarkit-lamba-80407114', '', { c1: '#1b1c1d', r: .55, met: .3 }, 1899, 'adet'],
  ['l-blasverk', 'BLÅSVERK bej 37 cm sarkıt', 'IKEA', IK + 'urun/blasverk-bej-37-cm-sarkit-lamba-60520903', '', { c1: '#d6c6ab', r: .7 }, 2399, 'adet'],
  ['l-svartnora', 'SVARTNORA siyah 38 cm sarkıt', 'IKEA', IK + 'urun/svartnora-siyah-38-cm-sarkit-lamba-40430772', '', { c1: '#242526', r: .3, met: .6 }, 6499, 'adet'],
  ['l-pirinc', 'Pirinç sarkıt', 'Çeşitli', null, 'pirinç sarkıt lamba', { pat: 'metal', c1: '#c39850', r: .25, met: 1 }],
]);
kume('vitrifiye', { pat: 'duz', r: .06 }, [
  ['x-integra', 'Integra asma klozet, beyaz', 'VitrA', V + 'asma-klozetler/integra-asma-klozet-beyaz-p-7041b003-0090', '', { c1: '#f6f6f4' }, 12027, 'adet'],
  ['x-metropole', 'Metropole asma klozet, beyaz', 'VitrA', V + 'asma-klozetler/metropole-asma-klozet-beyaz-p-7672b003-0559', '', { c1: '#f8f8f6' }, 17476, 'adet'],
  ['x-siyah', 'Mat siyah vitrifiye', 'Çeşitli', null, 'mat siyah asma klozet', { c1: '#1e1f20', r: .5 }],
]);
kume('bahcezemin', { r: .85 }, [
  ['s-cim', 'Doğal rulo çim', 'Çeşitli', null, 'doğal rulo çim m2', { pat: 'cim', c1: '#50672f', c2: '#75893f', c3: '#a09c5c' }],
  ['s-cimkoyu', 'Yoğun gölge çimi', 'Çeşitli', null, 'gölge çim tohumu', { pat: 'cim', c1: '#33541f', c2: '#4c6c2a', c3: '#6d7b3a' }],
  ['s-suni', '40 mm rulo suni çim', 'Kaan Zemin', KC + 'kaan-zemin-40-mm-rulo-cim-hali-genislik-2-metre/p/5000748006', '', { pat: 'cim', c1: '#3f7a2c', c2: '#5a9438', c3: '#8aa052' }],
  ['s-cakil', 'Dere çakılı', 'Çeşitli', null, 'dekoratif dere çakılı bahçe', { pat: 'cakil', c1: '#c4bcae', c2: '#8a8379', w: 4, h: 4 }],
  ['s-beyazcakil', 'Beyaz dolomit çakıl', 'Çeşitli', null, 'beyaz dolomit çakıl', { pat: 'cakil', c1: '#efece6', c2: '#cfcac0', w: 3.5, h: 3.5 }],
  ['s-kilit', 'Kilit parke taşı, gri', 'Çeşitli', null, 'kilit parke taşı gri 8 cm', { pat: 'kilit', c1: '#a4a39e', c2: '#7f7e7a', w: 20, h: 10, g: 4, ofs: .5, c3: '#5f5d58' }],
  ['s-begonit', 'Begonit taş, antrasit', 'Çeşitli', null, 'begonit parke taşı antrasit', { pat: 'kilit', c1: '#5f6163', c2: '#44474a', w: 30, h: 15, g: 4, ofs: .5, c3: '#3a3a39' }],
  ['s-granit', 'Granit küp taş', 'Çeşitli', null, 'granit küp taş 10x10', { pat: 'kilit', c1: '#9a9894', c2: '#6c6b69', w: 10, h: 10, g: 8, ofs: .5, c3: '#55524c' }],
]);
kume('deck', { pat: 'deck', w: 240, h: 14.6, g: 5, ofs: -1, r: .7 }, [
  ['q-kompozit', 'Kompozit deck döşeme profili, kahve', 'Aksmar', KC + 'aksmar-zemin-kompozit-deck-doseme-profili/p/5000272049', '', { c1: '#8e6545', c2: '#65452d' }],
  ['q-antrasit', 'Kompozit deck, antrasit', 'Safirkom', KC + 'safirkom-kompozit-zemin-dosemesi-1-m2-11-adet-30x30-cm-karo-antrasit-duz/p/5000852519', '', { c1: '#55585a', c2: '#3b3e40' }],
  ['q-iroko', 'İroko masif deck', 'Çeşitli', null, 'iroko deck', { c1: '#a86c3c', c2: '#784621' }],
  ['q-thermo', 'Thermowood dişbudak deck', 'Çeşitli', null, 'thermowood dişbudak deck', { c1: '#6f492d', c2: '#482c19' }],
]);
kume('cit', { pat: 'duz', r: .45, met: .3 }, [
  ['i-panjur', 'Panjur (menfez) bahçe çiti, antrasit', 'Tgo Çit', HB + 'tgo-cit-panjur-cit-menfez-cit-modern-bahce-citi-pm-HBC0000A8ZC2L', '', { c1: '#39424a' }],
  ['i-siyah', 'Panjur çit, mat siyah', 'Çeşitli', null, 'panjur çit siyah', { c1: '#1d1f21', r: .55 }],
  ['i-beyaz', 'Panjur çit, beyaz', 'Çeşitli', null, 'panjur çit beyaz', { c1: '#ecebe7' }],
  ['i-ahsap', 'Ahşap desenli alüminyum çit', 'Çeşitli', null, 'ahşap desenli alüminyum bahçe çiti', { pat: 'ahsap', c1: '#9a6b40', c2: '#6a4424', met: 0, r: .55 }],
]);
kume('bahcemob', { pat: 'duz', r: .5, met: .3 }, [
  ['n-lotus', 'Lotus alüminyum bahçe grubu, antrasit', 'Vieno Home Garden', KC + 'vieno-home-garden-lotus-aluminyum-bahce-balkon-oturma-grubu-antrasit/p/5000656464', '', { c1: '#34393d' }, 34000, 'takım'],
  ['n-revskar', 'REVSKÄR antrasit bahçe oturma grubu', 'IKEA', IK + 'urun/revskar-antrasit-bahce-oturma-grubu-70543739', '', { c1: '#43474a' }, 19999, 'takım'],
  ['n-beyaz', 'Beyaz alüminyum bahçe grubu', 'Çeşitli', null, 'beyaz alüminyum bahçe oturma grubu', { c1: '#efeeea' }],
  ['n-iroko', 'İroko bahçe grubu', 'Çeşitli', null, 'iroko bahçe oturma grubu', { pat: 'ahsap', c1: '#a06a3c', c2: '#704322', met: 0 }],
]);
kume('genel', { r: .5, pat: 'duz' }, [
  ['u-elektro', 'Siyah cam ankastre set', 'Çeşitli', null, 'siyah cam ankastre set', { c1: '#111214', r: .06 }],
  ['u-inoxset', 'Inox ankastre set', 'Çeşitli', null, 'inox ankastre set', { pat: 'metal', c1: '#b4b6b8', r: .3, met: 1 }],
  ['u-prizbeyaz', 'Priz/anahtar beyaz', 'Çeşitli', null, 'beyaz priz anahtar çerçeve', { c1: '#f5f5f3', r: .3 }],
  ['u-prizsiyah', 'Priz/anahtar mat siyah', 'Çeşitli', null, 'mat siyah priz anahtar', { c1: '#1d1e20', r: .55 }],
  ['u-ayna', 'Flotal ayna', 'Çeşitli', null, 'led ışıklı banyo aynası', { c1: '#f2f5f5', r: .015, met: 1 }],
  ['u-betonsaksi', 'Beton saksı', 'Çeşitli', null, 'beton saksı büyük', { pat: 'beton', c1: '#aaa8a2', c2: '#8a8882', g: 0, w: 200, h: 200, r: .85 }],
  ['u-siyahsaksi', 'Siyah saksı', 'Çeşitli', null, 'siyah saksı büyük', { c1: '#232527', r: .6 }],
  ['u-zeytin', 'Zeytin yeşili yaprak', 'Çeşitli', null, 'zeytin ağacı fidanı', { pat: 'yaprak', c1: '#5c7440', c2: '#94a670', r: .6 }],
  ['u-cinar', 'Koyu yeşil yaprak (akçaağaç, defne)', 'Çeşitli', null, 'süs ağacı fidanı', { pat: 'yaprak', c1: '#3f6127', c2: '#7a9c42', r: .6 }],
  ['u-sonbahar', 'Sonbahar yaprağı', 'Çeşitli', null, 'kırmızı akçaağaç fidanı', { pat: 'yaprak', c1: '#9c4a1c', c2: '#cf8a2e', r: .6 }],
  ['u-cicekpembe', 'Pembe sardunya', 'Çeşitli', null, 'sardunya fidesi pembe', { pat: 'yaprak', c1: '#d2557f', c2: '#f0a3bb', r: .6 }],
  ['u-cicekmor', 'Lavanta', 'Çeşitli', null, 'lavanta fidanı', { pat: 'yaprak', c1: '#6d55a8', c2: '#a48fd6', r: .6 }],
  ['u-ciceksari', 'Sarı kadife çiçeği', 'Çeşitli', null, 'kadife çiçeği fidesi', { pat: 'yaprak', c1: '#e09a17', c2: '#f7cf4d', r: .6 }],
  ['u-cicekbeyaz', 'Beyaz papatya', 'Çeşitli', null, 'papatya fidesi', { pat: 'yaprak', c1: '#e9e6da', c2: '#ffffff', r: .6 }],
  ['u-marul', 'Marul ve fesleğen fidesi', 'Çeşitli', null, 'sebze fidesi marul fesleğen', { pat: 'yaprak', c1: '#5f9131', c2: '#a3cc55', r: .6 }],
  ['u-domates', 'Domates', 'Çeşitli', null, 'domates fidesi', { c1: '#c8301c', r: .25 }],
  ['u-biber', 'Sarı biber', 'Çeşitli', null, 'biber fidesi', { c1: '#e8b21d', r: .25 }],
  ['u-govde', 'Ağaç gövdesi', 'Çeşitli', null, 'fidan', { pat: 'toprak', c1: '#6e5a45', c2: '#46382a', r: .95 }],
  ['u-salonbitki', 'Kauçuk bitkisi (ficus elastica)', 'Çeşitli', null, 'kauçuk bitkisi ficus elastica büyük', { pat: 'yaprak', c1: '#2f4c2b', c2: '#5c7d45', r: .38 }],
  ['u-kurudal', 'Kurutulmuş pampas, bej', 'Çeşitli', null, 'kurutulmuş pampas otu bej', { pat: 'yaprak', c1: '#c9ab80', c2: '#e6d4b4', r: .8 }],
  ['u-hasir', 'Hasır sepet saksı', 'Çeşitli', null, 'hasır sepet saksılık', { pat: 'kumas', c1: '#b7a07c', c2: '#8c7654', r: .9 }],
  ['u-seramik', 'El yapımı seramik, kırık beyaz', 'Çeşitli', null, 'el yapımı seramik vazo kırık beyaz', { c1: '#e6dfd2', r: .5 }],
  ['u-seramikkoyu', 'El yapımı seramik, kahve', 'Çeşitli', null, 'el yapımı seramik vazo kahverengi', { c1: '#6a4a38', r: .5 }],
  ['u-kitap', 'Mimari ve sanat kitapları', 'Çeşitli', null, 'mimari dekorasyon kitabı sert kapak', { c1: '#d8d0c2', r: .7 }],
  ['u-su', 'Havuz suyu', 'Çeşitli', null, 'havuz yapımı', { c1: '#2f8fa6', r: .04 }],
  ['u-tablo1', 'Soyut tablo, toprak tonları', 'Çeşitli', null, 'soyut kanvas tablo toprak tonları', { pat: 'soyut', c1: '#e3d6c0', c2: '#b5694a', c3: '#2f3f46', r: .8 }],
  ['u-tablo2', 'Soyut tablo, mavi', 'Çeşitli', null, 'soyut kanvas tablo mavi', { pat: 'soyut', c1: '#e6e6e0', c2: '#6f9aa8', c3: '#1d3c55', r: .8 }],
]);

export const KATAD = { cocukyatak: 'Çocuk karyolası', cocukmob: 'Çocuk mobilyası', oyuncak: 'Oyuncak', karo: 'Yer karosu / porselen', duvarkaro: 'Duvar karosu', parke: 'Parke', icboya: 'İç cephe boyası', discephe: 'Dış cephe', tas: 'Taş ve tuğla', cati: 'Çatı', dograma: 'Doğrama', cam: 'Cam', tezgah: 'Tezgâh', dolap: 'Kapak ve gövde', kapi: 'Kapı', metal: 'Metal yüzey', batarya: 'Batarya', vida: 'Çivi ve vida', kumas: 'Kumaş', hali: 'Halı', mobilya: 'Ahşap mobilya', lamba: 'Sarkıt', vitrifiye: 'Vitrifiye', bahcezemin: 'Bahçe zemini', deck: 'Deck', cit: 'Çit', bahcemob: 'Bahçe mobilyası', genel: 'Diğer' };

// parça: [id, ad, grup, kategoriler, varsayılan ürün, ölçü, bölge]
// ölçü: ust=üst yüzey m², yuz=tek yüz m², alan=toplam yüzey m², adet, mt | bölge: d=dış, s=salon, m=mutfak, u=üst kat
const zem = ['karo', 'parke'], duv = ['icboya', 'tas', 'duvarkaro', 'karo', 'discephe'];
export const PARCA = {};
[
  ['disCephe', 'Ana cephe kaplaması', 'Dış cephe', ['discephe', 'tas'], 'c-grenbeyaz', 'yuz', 'd'],
  ['yanCephe', 'Yan cephe kaplaması', 'Dış cephe', ['discephe', 'tas'], 'c-grenbeyaz', 'yuz', 'd'],
  ['konsol', 'Çıkma, konsol ve kat silmesi', 'Dış cephe', ['discephe', 'tas'], 'c-grenbeyaz', 'alan', 'd'],
  ['alinlik', 'Alınlık ve saçak altı', 'Dış cephe', ['discephe', 'dolap', 'cit'], 'c-mesekomp', 'alan', 'd'],
  ['subasman', 'Subasman', 'Dış cephe', ['tas', 'discephe'], 't-bazalt', 'yuz', 'd'],
  ['cati', 'Çatı kaplaması', 'Çatı', ['cati'], 'r-magma', 'ust', 'd'],
  ['oluk', 'Yağmur oluğu ve iniş borusu', 'Çatı', ['metal', 'cit'], 'm-antrasit', 'mt', 'd'],
  ['dograma', 'Pencere ve sürme doğramaları', 'Doğrama ve cam', ['dograma'], 'w-antrasit', 'adet', 'd'],
  ['cam', 'Pencere camı', 'Doğrama ve cam', ['cam'], 'g-standart', 'yuz', 'd'],
  ['denizlik', 'Denizlik', 'Doğrama ve cam', ['tezgah', 'karo', 'tas'], 'z-perla', 'ust', 'd'],
  ['disKapi', 'Dış kapı', 'Doğrama ve cam', ['kapi'], 'e-liv', 'adet', 'd'],
  ['sacak', 'Kapı üstü saçak', 'Doğrama ve cam', ['cit', 'metal'], 'm-antrasit', 'adet', 'd'],
  ['teras', 'Teras zemini', 'Bahçe', ['deck', 'karo', 'bahcezemin'], 'q-kompozit', 'ust', 'd'],
  ['cim', 'Çim alan', 'Bahçe', ['bahcezemin'], 's-cim', 'ust', 'd'],
  ['yol', 'Yürüyüş yolu ve otopark', 'Bahçe', ['bahcezemin', 'karo'], 's-kilit', 'ust', 'd'],
  ['bordur', 'Bordür ve basamak', 'Bahçe', ['tas', 'karo', 'bahcezemin'], 'k-basalt', 'mt', 'd'],
  ['citTas', 'Bahçe duvarı', 'Bahçe', ['tas', 'discephe'], 't-beton', 'yuz', 'd'],
  ['cit', 'Bahçe çiti ve kapı', 'Bahçe', ['cit', 'metal'], 'i-panjur', 'mt', 'd'],
  ['bahceMob', 'Bahçe mobilyası iskeleti', 'Bahçe', ['bahcemob'], 'n-lotus', 'adet', 'd'],
  ['bahceMinder', 'Bahçe minderleri', 'Bahçe', ['kumas'], 'f-keten', 'adet', 'd'],
  ['agac', 'Ağaç yaprakları', 'Bahçe', ['genel'], 'u-cinar', 'adet', 'd'],
  ['govde', 'Ağaç gövdeleri', 'Bahçe', ['genel'], 'u-govde', 'adet', 'd'],
  ['cali', 'Çalı ve çit bitkisi', 'Bahçe', ['genel'], 'u-zeytin', 'adet', 'd'],
  ['saksi', 'Saksılar', 'Bahçe', ['genel', 'tas'], 'u-betonsaksi', 'adet', 'd'],
  ['havuz', 'Havuz kaplaması', 'Bahçe', ['duvarkaro', 'karo'], 'd-mozaik', 'alan', 'd'],
  ['aplik', 'Dış aydınlatma', 'Bahçe', ['metal', 'cit'], 'm-siyah', 'adet', 'd'],
  ['salonZemin', 'Salon zemini', 'Salon', zem, 'p-bvt', 'ust', 's'],
  ['salonDuvar', 'Salon ve galeri duvarları', 'Salon', duv, 'b-kirikbeyaz', 'yuz', 's'],
  ['tvDuvar', 'TV duvarı', 'Salon', ['tas', 'karo', 'icboya', 'discephe'], 'k-travertino', 'yuz', 's'],
  ['kanepe', 'Kanepe', 'Salon', ['kumas'], 'f-kivik', 'adet', 's'],
  ['kirlent', 'Kırlentler', 'Salon', ['kumas'], 'f-petrol', 'adet', 's'],
  ['hali', 'Halı', 'Salon', ['hali', 'kumas'], 'h-krem', 'ust', 's'],
  ['sehpa', 'Sehpa ve TV ünitesi', 'Salon', ['mobilya', 'dolap'], 'y-ceviz', 'adet', 's'],
  ['tablo', 'Tablo', 'Salon', ['genel'], 'u-tablo1', 'adet', 's'],
  ['sarkit', 'Sarkıt lambalar', 'Salon', ['lamba', 'metal'], 'l-skurup', 'adet', 's'],
  ['perde', 'Perdeler', 'Salon', ['kumas'], 'f-keten', 'yuz', 's'],
  ['bitki', 'Salon bitkileri', 'Dekorasyon', ['genel'], 'u-salonbitki', 'adet', 's'],
  ['hasir', 'Bitki sepetleri', 'Dekorasyon', ['genel', 'kumas'], 'u-hasir', 'adet', 's'],
  ['seramik', 'Vazo, kase ve tabaklar', 'Dekorasyon', ['genel', 'tas'], 'u-seramik', 'adet', 's'],
  ['kitap', 'Kitaplar', 'Dekorasyon', ['genel', 'icboya'], 'u-kitap', 'adet', 's'],
  ['ortu', 'Şal ve havlular', 'Dekorasyon', ['kumas'], 'f-hardal', 'adet', 's'],
  ['kisProfil', 'Kış bahçesi profili', 'Mutfak', ['dograma', 'metal'], 'w-antrasit', 'adet', 'd'],
  ['kisCam', 'Kış bahçesi camı', 'Mutfak', ['cam'], 'g-solar7040', 'yuz', 'd'],
  ['kisTavan', 'Mutfak cam tavanı', 'Mutfak', ['cam', 'cati'], 'g-solar5025', 'yuz', 'd'],
  ['mutfakZemin', 'Mutfak ve yemek alanı zemini', 'Mutfak', zem, 'k-calacatta-r9', 'ust', 'a'],
  ['mutfakDuvar', 'Mutfak duvarları', 'Mutfak', duv, 'b-kirikbeyaz', 'yuz', 'a'],
  ['mutfakArasi', 'Tezgâh arası', 'Mutfak', ['duvarkaro', 'karo', 'tezgah'], 'd-zumrut', 'yuz', 'a'],
  ['mutfakDolap', 'Mutfak dolapları', 'Mutfak', ['dolap', 'mobilya'], 'o-forsbacka', 'adet', 'a'],
  ['tezgah', 'Mutfak tezgâhı', 'Mutfak', ['tezgah', 'karo'], 'z-fairy', 'ust', 'a'],
  ['ankastre', 'Ankastre cihazlar', 'Mutfak', ['genel'], 'u-elektro', 'adet', 'a'],
  ['evye', 'Evye', 'Mutfak', ['metal'], 'm-inox', 'adet', 'a'],
  ['yemekMasa', 'Yemek masası', 'Mutfak', ['mobilya', 'tezgah'], 'y-morby', 'adet', 'a'],
  ['sandalye', 'Sandalye ve tabureler', 'Mutfak', ['kumas', 'mobilya'], 'f-gladstad', 'adet', 'a'],
  ['holZemin', 'Giriş ve hol zemini', 'Hol ve merdiven', zem, 'k-calacatta-r9', 'ust', 'm'],
  ['holDuvar', 'Hol duvarları', 'Hol ve merdiven', duv, 'b-kirikbeyaz', 'yuz', 'm'],
  ['kizDuvar', 'Kız odası duvarları', 'Kız odası (3 yaş)', duv, 'b-kidskrem', 'yuz', 'k'],
  ['kizVurgu', 'Kız odası renkli duvar', 'Kız odası (3 yaş)', duv, 'b-kidspudra', 'yuz', 'k'],
  ['kizZemin', 'Kız odası zemini', 'Kız odası (3 yaş)', zem, 'p-kristal', 'ust', 'k'],
  ['kizYatak', 'Çatılı yatak', 'Kız odası (3 yaş)', ['cocukyatak', 'mobilya'], 'cy-kosk', 'adet', 'k'],
  ['kizTekstil', 'Kız nevresimi ve kumaşlar', 'Kız odası (3 yaş)', ['kumas'], 'f-pudra', 'adet', 'k'],
  ['kizDolap', 'Kız gardırobu, raf ve masa', 'Kız odası (3 yaş)', ['cocukmob', 'dolap', 'mobilya'], 'cm-smastad', 'adet', 'k'],
  ['kizHali', 'Kız odası halısı', 'Kız odası (3 yaş)', ['hali', 'kumas'], 'h-barndrom', 'adet', 'k'],
  ['erkekDuvar', 'Erkek odası duvarları', 'Erkek odası (5 yaş)', duv, 'b-kidskrem', 'yuz', 'e'],
  ['erkekVurgu', 'Dağ desenli duvar rengi', 'Erkek odası (5 yaş)', ['icboya'], 'b-kidsmavi', 'yuz', 'e'],
  ['erkekZemin', 'Erkek odası zemini', 'Erkek odası (5 yaş)', zem, 'p-kristal', 'ust', 'e'],
  ['erkekYatak', 'Uzayan karyola ve çalışma masası', 'Erkek odası (5 yaş)', ['cocukyatak', 'mobilya'], 'cy-sundvik', 'adet', 'e'],
  ['erkekTekstil', 'Erkek nevresimi ve kumaşlar', 'Erkek odası (5 yaş)', ['kumas'], 'f-mavi', 'adet', 'e'],
  ['erkekDolap', 'Erkek gardırobu ve raf', 'Erkek odası (5 yaş)', ['cocukmob', 'dolap', 'mobilya'], 'cm-smastad', 'adet', 'e'],
  ['tirmanma', 'Ahşap tırmanma duvarı (İsveç duvarı)', 'Erkek odası (5 yaş)', ['mobilya'], 'y-danderyd', 'adet', 'e'],
  ['erkekHali', 'Erkek odası halısı', 'Erkek odası (5 yaş)', ['hali', 'kumas'], 'h-aftonsparv', 'adet', 'e'],
  ['oyuncakA', 'Oyuncaklar, birinci renk', 'Erkek odası (5 yaş)', ['oyuncak'], 'ck-hardal', 'adet', 'e'],
  ['oyuncakB', 'Oyuncaklar, ikinci renk', 'Erkek odası (5 yaş)', ['oyuncak'], 'ck-mercan', 'adet', 'e'],
  ['basamak', 'Basamak kaplaması', 'Hol ve merdiven', ['parke', 'mobilya', 'karo', 'tezgah'], 'y-ekedalen', 'adet', 'm'],
  ['rihtGovde', 'Merdiven gövdesi ve rıht', 'Hol ve merdiven', ['icboya', 'karo', 'tezgah'], 'b-beyaz', 'alan', 'm'],
  ['korkuluk', 'Korkuluk (çubuk veya cam)', 'Hol ve merdiven', ['metal', 'cam'], 'g-standart', 'mt', 'm'],
  ['kupeste', 'Küpeşte', 'Hol ve merdiven', ['mobilya', 'metal'], 'm-siyah', 'mt', 'm'],
  ['tavan', 'Zemin kat tavanı', 'Hol ve merdiven', ['icboya', 'discephe'], 'b-beyaz', 'yuz', 'm'],
  ['icKapi', 'İç kapılar ve pervaz', 'Hol ve merdiven', ['kapi', 'dolap'], 'e-beyazlake', 'adet', 'u'],
  ['supurgelik', 'Süpürgelik', 'Hol ve merdiven', ['dolap', 'mobilya', 'parke'], 'o-stensund', 'mt', 's'],
  ['ustHolZemin', 'Üst hol zemini', 'Üst kat', zem, 'p-bvt', 'ust', 'u'],
  ['galeriPlaka', 'Galeri plakası zemini', 'Üst kat', zem, 'p-bvt', 'ust', 's'],
  ['yatakZemin', 'Yatak odası zeminleri', 'Üst kat', zem, 'p-kristal', 'ust', 'u'],
  ['yatakDuvar', 'Yatak odası duvarları', 'Üst kat', duv, 'b-kirikbeyaz', 'yuz', 'u'],
  ['yatakVurgu', 'Yatak başı duvarı', 'Üst kat', duv, 'b-adacayi', 'yuz', 'u'],
  ['ustTavan', 'Eğimli çatı altı tavan', 'Üst kat', ['icboya', 'discephe', 'mobilya'], 'b-beyaz', 'yuz', 'u'],
  ['kiris', 'Görünür ahşap kirişler', 'Üst kat', ['mobilya', 'dolap'], 'y-morby', 'mt', 'u'],
  ['yatak', 'Karyolalar', 'Üst kat', ['kumas', 'mobilya'], 'f-gladstad', 'adet', 'u'],
  ['nevresim', 'Nevresim ve yastık', 'Üst kat', ['kumas'], 'f-beyazpamuk', 'adet', 'u'],
  ['gardrop', 'Gardırop ve komodin', 'Üst kat', ['dolap', 'mobilya'], 'o-kasmir', 'adet', 'u'],
  ['banyoZemin', 'Banyo zemini', 'Banyo', ['karo', 'duvarkaro'], 'k-cement', 'ust', 'u'],
  ['banyoDuvar', 'Banyo duvarı', 'Banyo', ['karo', 'duvarkaro', 'tas'], 'k-calacatta', 'yuz', 'u'],
  ['vitrifiye', 'Klozet ve lavabo', 'Banyo', ['vitrifiye'], 'x-integra', 'adet', 'u'],
  ['banyoDolap', 'Banyo dolabı', 'Banyo', ['dolap', 'mobilya'], 'o-ceviz', 'adet', 'u'],
  ['batarya', 'Bataryalar ve duş', 'Banyo', ['batarya', 'metal'], 'a-root', 'adet', 'u'],
  ['dusCam', 'Duş camı', 'Banyo', ['cam'], 'g-standart', 'yuz', 'u'],
  ['ayna', 'Ayna', 'Banyo', ['genel'], 'u-ayna', 'yuz', 'u'],
  ['vida', 'Deck ve doğrama vidaları', 'Çivi, vida ve donanım', ['vida', 'metal'], 'v-spax', 'adet', 'd'],
  ['camVida', 'Korkuluk cam tutucuları', 'Çivi, vida ve donanım', ['metal', 'vida'], 'm-siyah', 'adet', 'm'],
  ['civi', 'Tablo çivisi', 'Çivi, vida ve donanım', ['vida'], 'v-pirinc', 'adet', 's'],
  ['kol', 'Kapı ve pencere kolları', 'Çivi, vida ve donanım', ['metal'], 'm-siyah', 'adet', 'u'],
  ['kulp', 'Dolap kulpları', 'Çivi, vida ve donanım', ['metal'], 'm-siyah', 'adet', 'm'],
  ['priz', 'Priz ve anahtarlar', 'Çivi, vida ve donanım', ['genel', 'metal'], 'u-prizbeyaz', 'adet', 'm'],
].forEach(([id, ad, grup, kat, v, olcu, b]) => { PARCA[id] = { id, ad, grup, kat, v, olcu, b }; });

export const TARZ = {
  mevcut: { ad: 'Beyaz ve antrasit', m: {} },
  dogal: { ad: 'Taş ve meşe', m: { disCephe: 'c-krem', yanCephe: 'c-krem', konsol: 'c-krem', subasman: 't-traverten', dograma: 'w-altinmese', cati: 'r-toprak', cit: 'i-ahsap', citTas: 't-traverten', teras: 'k-travertino', yol: 's-granit', tvDuvar: 't-traverten', salonZemin: 'p-yildiz', mutfakDolap: 'o-kasmir', mutfakArasi: 'd-biskuvi', holZemin: 'k-lightstone', mutfakZemin: 'k-lightstone', kanepe: 'f-soderhamn', kirlent: 'f-kiremit', banyoDuvar: 'k-lightbeyaz', banyoZemin: 'k-travertino', kupeste: 'y-ekedalen', tezgah: 'z-perla' } },
  koyu: { ad: 'Koyu modern', m: { disCephe: 'c-antrasit', yanCephe: 'c-antrasit', konsol: 'c-duz', alinlik: 'c-cevizkomp', dograma: 'w-siyah', cati: 'r-kenet', teras: 'q-thermo', yol: 's-begonit', salonZemin: 'k-basalt', holZemin: 'k-basalt', mutfakZemin: 'k-basalt', tvDuvar: 'k-siyahmermer', mutfakDolap: 'o-antrasit', mutfakArasi: 'k-siyahmermer', tezgah: 'z-siyah', kanepe: 'f-idanas', kirlent: 'f-hardal', hali: 'h-gri', yatakVurgu: 'b-antrasit', yatak: 'f-idanas', banyoDuvar: 'k-urban', banyoZemin: 'k-urban', cit: 'i-siyah', icKapi: 'e-siyah', basamak: 'y-ceviz' } },
  ege: { ad: 'Ege', m: { disCephe: 'c-duz', yanCephe: 'c-duz', konsol: 'c-duz', alinlik: 'o-stensund', subasman: 't-mugla', dograma: 'w-beyaz', cati: 'r-diva', teras: 'k-lightbeyaz', yol: 's-beyazcakil', citTas: 't-mugla', cit: 'i-beyaz', agac: 'u-zeytin', salonZemin: 'k-lightbeyaz', holZemin: 'k-lightbeyaz', mutfakZemin: 'k-lightbeyaz', tvDuvar: 't-mugla', mutfakDolap: 'o-stensund', mutfakArasi: 'd-lacivert', kanepe: 'f-keten', kirlent: 'f-petrol', hali: 'h-jut', yatakVurgu: 'b-petrol', banyoDuvar: 'd-terra', banyoZemin: 'k-lightbeyaz', icKapi: 'e-mese', bahceMob: 'n-iroko' } },
};
Object.assign(TARZ, {
  toprak: { ad: 'Sıcak toprak', m: { disCephe: 'c-toprak', yanCephe: 'c-krem', konsol: 'c-krem', alinlik: 'c-cevizkomp', subasman: 't-traverten', dograma: 'w-siyah', cati: 'r-toprak', teras: 'k-travertino', yol: 's-granit', citTas: 't-traverten', cit: 'i-ahsap', salonZemin: 'p-ceviz', galeriPlaka: 'p-ceviz', ustHolZemin: 'p-ceviz', holZemin: 'k-travertino', mutfakZemin: 'k-travertino', salonDuvar: 'b-kum', tvDuvar: 't-traverten', mutfakDolap: 'o-ceviz', mutfakArasi: 'd-terra', tezgah: 'z-perla', kanepe: 'f-soderhamn', kirlent: 'f-kiremit', hali: 'h-jut', sehpa: 'y-ceviz', yatakVurgu: 'b-terakota', yatak: 'f-kivik', gardrop: 'o-ceviz', banyoDuvar: 'k-travertino', banyoZemin: 'k-lightstone', batarya: 'a-pirinc', sarkit: 'l-pirinc', kulp: 'm-pirinc', basamak: 'y-ceviz' } },
  japandi: { ad: 'Japandi', m: { disCephe: 'c-krem', yanCephe: 'c-duz', konsol: 'c-duz', alinlik: 'c-mesekomp', dograma: 'w-siyah', cati: 'r-kenet', teras: 'q-iroko', cit: 'i-ahsap', yol: 's-cakil', salonZemin: 'p-kristal', galeriPlaka: 'p-kristal', ustHolZemin: 'p-kristal', holZemin: 'k-lightstone', mutfakZemin: 'k-lightstone', salonDuvar: 'b-kirikbeyaz', tvDuvar: 'b-kum', mutfakDolap: 'o-forsbacka', mutfakArasi: 'd-biskuvi', tezgah: 'z-perla', kanepe: 'f-keten', kirlent: 'f-gladstad', hali: 'h-jut', sehpa: 'y-danderyd', yatakVurgu: 'b-bej', yatak: 'f-keten', gardrop: 'o-forsbacka', banyoDuvar: 'k-lightstone', banyoZemin: 'k-forte', banyoDolap: 'o-forsbacka', sarkit: 'l-blasverk', kupeste: 'y-danderyd', icKapi: 'e-mese' } },
  orman: { ad: 'Zeytin ve ceviz', m: { disCephe: 'c-gri', yanCephe: 'c-gri', konsol: 'c-duz', alinlik: 'c-cevizkomp', subasman: 't-bazalt', dograma: 'w-siyah', cati: 'r-singil', teras: 'q-thermo', yol: 's-begonit', salonZemin: 'p-karya', galeriPlaka: 'p-karya', ustHolZemin: 'p-karya', holZemin: 'k-forte', mutfakZemin: 'k-forte', salonDuvar: 'b-kirikbeyaz', tvDuvar: 'b-adacayi', mutfakDolap: 'o-yesil', mutfakArasi: 'k-calacatta', tezgah: 'z-masif', kanepe: 'f-gladstad', kirlent: 'f-hardal', hali: 'h-krem', sehpa: 'y-ceviz', yatakVurgu: 'b-adacayi', gardrop: 'o-ceviz', banyoDuvar: 'd-zumrut', banyoZemin: 'k-terrazzo', batarya: 'a-pirinc', kulp: 'm-pirinc', sarkit: 'l-pirinc' } },
  tugla: { ad: 'Tuğla ve çelik', m: { disCephe: 't-tugla', yanCephe: 't-tugla', konsol: 'c-antrasit', alinlik: 'c-cevizkomp', dograma: 'w-siyah', cati: 'r-kenet', teras: 'q-antrasit', yol: 's-begonit', cit: 'i-siyah', salonZemin: 'k-urban', galeriPlaka: 'k-urban', holZemin: 'k-urban', mutfakZemin: 'k-urban', tvDuvar: 't-tugla', mutfakDolap: 'o-antrasit', mutfakArasi: 'd-metro', tezgah: 'z-masif', kanepe: 'f-idanas', kirlent: 'f-kiremit', hali: 'h-gri', sehpa: 'y-siyah', yatakVurgu: 'b-antrasit', yatak: 'f-idanas', banyoDuvar: 'd-metro', banyoZemin: 'k-urban', icKapi: 'e-siyah', sarkit: 'l-svartnora' } },
});
for (const t of Object.values(TARZ)) if (t.m.dograma) t.m.kisProfil = t.m.dograma;
// "Diğer" kategorisindeki parçalar için yalnızca anlamlı seçenekler
export const SEC = { agac: ['u-cinar', 'u-zeytin', 'u-sonbahar'], cali: ['u-zeytin', 'u-cinar', 'u-sonbahar'], govde: ['u-govde'], saksi: ['u-betonsaksi', 'u-siyahsaksi'], tablo: ['u-tablo1', 'u-tablo2'], ankastre: ['u-elektro', 'u-inoxset'], ayna: ['u-ayna'], priz: ['u-prizbeyaz', 'u-prizsiyah'] };
