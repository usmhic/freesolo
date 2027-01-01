/**
 * Real, freely licensed photos for listings whose host hasn't uploaded a cover:
 * the game's own Wikimedia Commons photos of the five cities, with their credits.
 * Generated from api/src/main/resources/play/cities; a test keeps the two in step.
 */
import type { Photo } from "@/lib/play";

export const CITY_PHOTOS: { city: string; names: string[]; photos: Photo[] }[] = [
  {
    city: "cordoba",
    names: ["cordoba", "cordoue", "قرطبة"],
    photos: [
      {"url": "/play/photos/city-cordoba.webp", "page": "https://commons.wikimedia.org/wiki/File:C%C3%B3rdoba_aerial_2.jpg", "author": "kallerna", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/cordoba-mezquita.webp", "page": "https://commons.wikimedia.org/wiki/File:Mezquita_de_C%C3%B3rdoba_desde_el_aire_(C%C3%B3rdoba,_Espa%C3%B1a).jpg", "author": "Toni Castillo Quero", "license": "CC BY-SA 2.0"},
      {"url": "/play/photos/cordoba-roman-bridge.webp", "page": "https://commons.wikimedia.org/wiki/File:Puente_Romano_Cordoba.jpg", "author": "Rafesmar", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/cordoba-maimonides.webp", "page": "https://commons.wikimedia.org/wiki/File:Ben_Maim%C3%B3nides._C%C3%B3rdoba,_Espa%C3%B1a-eue.jpg", "author": "Lmbuga (Luis Miguel Bugallo Sánchez)", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/cordoba-alcazar.webp", "page": "https://commons.wikimedia.org/wiki/File:Cordoba-6_(48026780817).jpg", "author": "Ajay Suresh from New York, NY, USA", "license": "CC BY 2.0"},
      {"url": "/play/photos/cordoba-corredera.webp", "page": "https://commons.wikimedia.org/wiki/File:C%C3%B3rdoba_-_Plaza_de_la_Corredera.jpg", "author": "Benjamin Smith", "license": "CC BY-SA 4.0"},
    ],
  },
  {
    city: "porto",
    names: ["oporto", "porto", "بورتو"],
    photos: [
      {"url": "/play/photos/city-porto.webp", "page": "https://commons.wikimedia.org/wiki/File:Puente_Don_Luis_I,_Oporto,_Portugal,_2012-05-09,_DD_13.JPG", "author": "Diego Delso", "license": "CC BY-SA 3.0"},
      {"url": "/play/photos/porto-sao-bento.webp", "page": "https://commons.wikimedia.org/wiki/File:Esta%C3%A7%C3%A3o_Ferrovi%C3%A1ria_de_Porto_-_S%C3%A3o_Bento.JPG", "author": "HombreDHojalata", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/porto-se.webp", "page": "https://commons.wikimedia.org/wiki/File:Porto,_S%C3%A9_do_Porto_(9).jpg", "author": "Laszlo Daroczy from Miskolc, Hungary", "license": "CC BY 2.0"},
      {"url": "/play/photos/porto-luis-bridge.webp", "page": "https://commons.wikimedia.org/wiki/File:Dom_Lu%C3%ADs_I_Bridge_(36961760686).jpg", "author": "Deensel", "license": "CC BY 2.0"},
      {"url": "/play/photos/porto-clerigos.webp", "page": "https://commons.wikimedia.org/wiki/File:Torre_de_los_Cl%C3%A9rigos,_Oporto,_Portugal,_2012-05-09,_DD_01.JPG", "author": "Diego Delso", "license": "CC BY-SA 3.0"},
      {"url": "/play/photos/porto-lello.webp", "page": "https://commons.wikimedia.org/wiki/File:Lello_Bookshop_9_April_2026.jpg", "author": "Guinness323", "license": "CC0"},
      {"url": "/play/photos/porto-carmo.webp", "page": "https://commons.wikimedia.org/wiki/File:Igreja_do_Carmo_(Porto)_2.jpg", "author": "T meltzer", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/porto-alminhas.webp", "page": "https://commons.wikimedia.org/wiki/File:Alminhas_da_Ponte_2024.jpg", "author": "Joseolgon", "license": "CC BY 4.0"},
    ],
  },
  {
    city: "rotterdam",
    names: ["roterdam", "rotterdam", "روتردام"],
    photos: [
      {"url": "/play/photos/city-rotterdam.webp", "page": "https://commons.wikimedia.org/wiki/File:A_view_of_Rotterdam,_taken_from_the_roof_of_the_Maassilo,_Rotterdam,_The_Netherlands.jpg", "author": "Rob Oo", "license": "CC BY 2.0"},
      {"url": "/play/photos/rotterdam-destroyed-city.webp", "page": "https://commons.wikimedia.org/wiki/File:Rotterdam_zadkine_monument.jpg", "author": "F.Eveleens", "license": "CC BY 3.0"},
      {"url": "/play/photos/rotterdam-witte-huis.webp", "page": "https://commons.wikimedia.org/wiki/File:Rotterdam_Het_Witte_Huis_1900.jpg", "author": "Wikimedia Commons", "license": "Public domain"},
      {"url": "/play/photos/rotterdam-erasmus.webp", "page": "https://commons.wikimedia.org/wiki/File:Rotterdam_standbeeld_Erasmus.jpg", "author": "Wikimedia Commons", "license": "CC BY 1.0"},
      {"url": "/play/photos/rotterdam-cube-houses.webp", "page": "https://commons.wikimedia.org/wiki/File:Cube_houses_(DSC_3076).jpg", "author": "Trougnouf (Benoit Brummer)", "license": "CC BY 4.0"},
      {"url": "/play/photos/rotterdam-erasmus-bridge.webp", "page": "https://commons.wikimedia.org/wiki/File:Erasmusbrug,_September_2019.jpg", "author": "Martin Falbisoner", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/rotterdam-hotel-new-york.webp", "page": "https://commons.wikimedia.org/wiki/File:Rotterdam_hotel_newyork.jpg", "author": "F.Eveleens", "license": "CC BY 3.0"},
      {"url": "/play/photos/rotterdam-delfshaven.webp", "page": "https://commons.wikimedia.org/wiki/File:Rotterdam_pelgrimskerk.jpg", "author": "F.Eveleens", "license": "CC BY 3.0"},
    ],
  },
  {
    city: "salzburg",
    names: ["salzbourg", "salzburg", "salzburgo", "سالزبورغ"],
    photos: [
      {"url": "/play/photos/city-salzburg.webp", "page": "https://commons.wikimedia.org/wiki/File:Salzburg_(48489551981).jpg", "author": "Jorge Franganillo", "license": "CC BY 2.0"},
      {"url": "/play/photos/salzburg-mozart.webp", "page": "https://commons.wikimedia.org/wiki/File:Salzburg,_Getreidegasse_9,_Mozarts_Geburtshaus.jpg", "author": "Andreas Stiasny", "license": "CC BY-SA 3.0 at"},
      {"url": "/play/photos/salzburg-cathedral.webp", "page": "https://commons.wikimedia.org/wiki/File:Salzburg_Cathedral_1.jpg", "author": "Bede735c", "license": "CC BY-SA 3.0"},
      {"url": "/play/photos/salzburg-mirabell.webp", "page": "https://commons.wikimedia.org/wiki/File:Palatul_Mirabell1.jpg", "author": "Cezar Suceveanu", "license": "CC BY-SA 3.0"},
      {"url": "/play/photos/salzburg-fortress.webp", "page": "https://commons.wikimedia.org/wiki/File:Salzburg_-_Festung_Hohensalzburg.JPG", "author": "C.Stadler/Bwag", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/salzburg-st-peter.webp", "page": "https://commons.wikimedia.org/wiki/File:Cemetery_at_St._Peter%27s_in_Salzburg_2.jpg", "author": "Wikimedia Commons", "license": "Public domain"},
      {"url": "/play/photos/salzburg-sphaera.webp", "page": "https://commons.wikimedia.org/wiki/File:Salzburg_Kapitelplatz_Sphaera_(Stephan_Balkenhol)-8104.jpg", "author": "Isiwal", "license": "CC BY-SA 4.0"},
    ],
  },
  {
    city: "tangier",
    names: ["tanger", "tangier", "طنجة"],
    photos: [
      {"url": "/play/photos/city-tangier.webp", "page": "https://commons.wikimedia.org/wiki/File:Tanger_cor.jpg", "author": "Ifni95", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/tangier-grand-socco.webp", "page": "https://commons.wikimedia.org/wiki/File:Grand_Socco_Tangier.jpg", "author": "Chris Yunker", "license": "CC BY-SA 2.0"},
      {"url": "/play/photos/tangier-legation.webp", "page": "https://commons.wikimedia.org/wiki/File:Museo_del_Antiguo_Legado_Estadounidense,_T%C3%A1nger,_Marruecos,_2015-12-11,_DD_44-46_HDR.JPG", "author": "Diego Delso", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/tangier-kasbah.webp", "page": "https://commons.wikimedia.org/wiki/File:Kasbah_Museum_of_Tangier_17092021_003.jpg", "author": "Yamen", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/tangier-petit-socco.webp", "page": "https://commons.wikimedia.org/wiki/File:Morocco_Tangier_Petit_Socco.jpg", "author": "Boubloub", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/tangier-tombs.webp", "page": "https://commons.wikimedia.org/wiki/File:So-called_phoenician_tombs_in_Tangier_(43979).jpg", "author": "Ideophagous", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/tangier-ibn-battuta.webp", "page": "https://commons.wikimedia.org/wiki/File:Inside_Ibn_Battuta%27s_Tomb_-_Tangier.jpg", "author": "Anass Sedrati", "license": "CC BY-SA 4.0"},
      {"url": "/play/photos/tangier-cervantes.webp", "page": "https://commons.wikimedia.org/wiki/File:Gran_Teatro_Cervantes2.jpg", "author": "Cosmo45", "license": "CC BY 2.0"},
    ],
  },
];

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * A real photo of the listing's city, the same one every time for the same
 * listing, or null when the city isn't one the game has photos for (we never
 * show one city's photo for another).
 */
export function cityPhotoFor(listing: { id: string; city?: string | null }): Photo | null {
  if (!listing.city) return null;
  const name = fold(listing.city);
  const match = CITY_PHOTOS.find((c) => c.names.includes(name));
  if (!match) return null;
  return match.photos[hash(listing.id) % match.photos.length];
}
