import type {
  AmenityKey,
  Banner,
  Campaign,
  Category,
  CitySeed,
  Experience,
  Host,
  InteriorKind,
  Listing,
  PhotoQueries,
  Review,
  Service,
} from '#shared/types'
import { createRng } from '#shared/utils/random'
import { addDays } from '#shared/utils/date'
import { PLACEHOLDER } from '#shared/utils/placeholder'

export interface BookedOffset {
  start: number
  end: number
}

export type ListingRecord = Omit<Listing, 'bookedRanges'> & {
  bookedOffsets: BookedOffset[]
}

const rng = createRng(20261121)
const avatar = (n: number): string => `https://i.pravatar.cc/150?img=${(n % 70) + 1}`

/** Yorum tarihleri bugüne bağlı olmasın diye sabit referans tarih kullanılır. */
const REVIEW_REFERENCE_DATE = '2026-06-01'

function pickCyclic<T>(arr: readonly T[], index: number): T {
  const item = arr[index % arr.length]
  if (item === undefined) {
    throw new Error('Seed dizisi boş olamaz')
  }
  return item
}

/** İç mekan tarzı → Wikimedia Commons sorguları. */
export const INTERIOR_QUERIES = {
  urban: ['apartment interior', 'living room interior', 'kitchen interior', 'bedroom interior'],
  seaside: ['holiday home interior', 'holiday villa', 'swimming pool villa', 'balcony view sea', 'villa interior'],
  aegean: ['stone house', 'villa interior', 'holiday home interior', 'bedroom interior'],
  cave: ['cave hotel', 'Cappadocia hotel', 'hotel room interior', 'stone house'],
  chalet: ['chalet', 'ski chalet', 'log cabin', 'cottage interior'],
  wooden: ['log cabin', 'wooden house', 'cottage interior', 'bungalow'],
  castle: ['manor house interior', 'dining room interior', 'bedroom interior', 'Château Loire hotel'],
  farmhouse: ['farmhouse Tuscany', 'cottage interior', 'kitchen interior', 'villa interior'],
  tropical: ['Bali villa', 'Ubud hotel', 'bungalow', 'swimming pool villa'],
} as const satisfies Record<InteriorKind, readonly string[]>

export const GENERIC_INTERIOR = [
  'hotel room interior',
  'bedroom interior',
  'bathroom interior',
  'kitchen interior',
  'living room interior',
  'hotel interior',
] as const

export const CATEGORIES: Category[] = [
  { key: 'icons', label: 'İkonik', icon: 'Crown' },
  { key: 'trending', label: 'Trend', icon: 'Flame' },
  { key: 'amazing-views', label: 'Muhteşem manzara', icon: 'Mountain' },
  { key: 'beach', label: 'Sahil', icon: 'Waves' },
  { key: 'pools', label: 'Harika havuzlar', icon: 'WavesLadder' },
  { key: 'cabins', label: 'Kulübeler', icon: 'TreePine' },
  { key: 'countryside', label: 'Kırsal', icon: 'Tractor' },
  { key: 'tiny-homes', label: 'Mini evler', icon: 'House' },
  { key: 'lakefront', label: 'Göl kenarı', icon: 'Sailboat' },
  { key: 'design', label: 'Tasarım', icon: 'Gem' },
  { key: 'omg', label: 'İnanılmaz!', icon: 'Sparkles' },
  { key: 'castles', label: 'Şatolar', icon: 'Castle' },
  { key: 'skiing', label: 'Kayak', icon: 'MountainSnow' },
  { key: 'tropical', label: 'Tropik', icon: 'Palmtree' },
  { key: 'camping', label: 'Kamp', icon: 'Tent' },
  { key: 'mansions', label: 'Malikaneler', icon: 'Landmark' },
]

export const CITIES: CitySeed[] = [
  {
    city: 'İstanbul', country: 'Türkiye', lat: 41.0369, lng: 28.985, cats: ['trending', 'design', 'amazing-views'], basePrice: 3200,
    photoQueries: ['Bosphorus Istanbul view', 'Galata Tower Istanbul'],
    stayQueries: ['Istanbul house', 'Istanbul hotel'],
    interior: 'urban',
    variants: [
      { type: 'apartment', noun: 'Boğaz manzaralı daire' },
      { type: 'apartment', noun: "Galata'da loft" },
      { type: 'apartment', noun: "Cihangir'de çatı katı" },
      { type: 'hotel', noun: "Sultanahmet'te butik otel odası" },
      { type: 'apartment', noun: "Kadıköy'de stüdyo daire" },
    ],
    subtitles: ['Boğaz manzaralı', "Galata Kulesi'ne yürüme mesafesinde", 'Tarihi yarımadada', 'Metroya 3 dakika'],
    locationAmenities: ['waterfront'],
    blurb: 'İki kıtayı birleştiren şehrin kalbinde; tarihi yarımada, Galata ve Boğaz kıyısı birkaç adım ötede.',
  },
  {
    city: 'Bodrum', country: 'Türkiye', lat: 37.0344, lng: 27.4305, cats: ['beach', 'pools', 'mansions'], basePrice: 6500,
    photoQueries: ['Bodrum Castle harbour', 'Bodrum marina'],
    stayQueries: ['Bodrum house', 'Bodrum hotel'],
    interior: 'seaside',
    variants: [
      { type: 'house', noun: 'özel havuzlu villa' },
      { type: 'house', noun: 'beyaz badanalı taş ev' },
      { type: 'guesthouse', noun: 'koy manzaralı misafirhane' },
      { type: 'house', noun: 'denize sıfır yazlık' },
    ],
    subtitles: ['Koy manzaralı', "Bodrum Kalesi'ne 10 dk", 'Özel havuzlu', 'Plaja yürüme mesafesinde'],
    locationAmenities: ['beachfront'],
    blurb: "Ege'nin turkuaz koylarına bakan, beyaz badanalı evleri ve marinasıyla ünlü Bodrum yarımadasında.",
  },
  {
    city: 'Kaş', country: 'Türkiye', lat: 36.2018, lng: 29.6377, cats: ['beach', 'amazing-views', 'pools'], basePrice: 4800,
    photoQueries: ['Kaş Antalya harbour', 'Kaputaş beach'],
    stayQueries: ['Kalkan Turkey', 'Kaş hotel'],
    interior: 'seaside',
    variants: [
      { type: 'house', noun: 'Meis manzaralı villa' },
      { type: 'guesthouse', noun: 'begonvilli taş pansiyon' },
      { type: 'apartment', noun: 'liman yakınında daire' },
      { type: 'house', noun: 'yarımadada havuzlu ev' },
    ],
    subtitles: ['Meis Adası manzaralı', 'Limana 5 dakika', 'Dalış noktalarına yakın', 'Özel havuzlu'],
    locationAmenities: ['beachfront'],
    blurb: 'Likya kıyısında, dalış ve tekne turlarıyla ünlü sakin bir sahil kasabasında.',
  },
  {
    city: 'Kapadokya', country: 'Türkiye', lat: 38.6431, lng: 34.8289, cats: ['omg', 'icons', 'amazing-views'], basePrice: 5200,
    photoQueries: ['Göreme fairy chimneys', 'Cappadocia hot air balloons'],
    stayQueries: ['Cappadocia hotel', 'Göreme cave hotel', 'cave hotel'],
    interior: 'cave',
    variants: [
      { type: 'hotel', noun: 'mağara otel odası' },
      { type: 'house', noun: 'peri bacası manzaralı taş ev' },
      { type: 'hotel', noun: 'teraslı mağara suit' },
      { type: 'guesthouse', noun: "Uçhisar'da kaya oyma misafirhane" },
    ],
    subtitles: ['Balon manzaralı teras', "Göreme Açık Hava Müzesi'ne 5 dk", 'Kayaya oyulmuş', 'Peri bacaları arasında'],
    locationAmenities: [],
    blurb: 'Peri bacaları ve gün doğumundaki sıcak hava balonlarıyla ünlü Göreme vadisinde, kayaya oyulmuş bir mekan.',
  },
  {
    city: 'Uludağ', country: 'Türkiye', lat: 40.1, lng: 29.12, cats: ['skiing', 'cabins'], basePrice: 4100,
    photoQueries: ['Uludağ ski resort', 'Uludağ winter snow'],
    stayQueries: ['ski chalet', 'Uludağ hotel'],
    interior: 'chalet',
    variants: [
      { type: 'house', noun: 'şömineli dağ evi' },
      { type: 'hotel', noun: 'pist kenarında otel odası' },
      { type: 'house', noun: 'ahşap kayak evi' },
    ],
    subtitles: ['Pistlere yürüme mesafesinde', 'Teleferiğe yakın', 'Şömineli', 'Orman içinde'],
    locationAmenities: ['ski-in'],
    blurb: "Türkiye'nin en bilinen kayak merkezinde, pistlere ve teleferiğe birkaç dakika uzaklıkta.",
  },
  {
    city: 'Rize', country: 'Türkiye', lat: 40.9, lng: 40.95, cats: ['cabins', 'countryside', 'tiny-homes'], basePrice: 2300,
    photoQueries: ['Ayder plateau', 'Uzungöl'],
    stayQueries: ['Ayder', 'wooden house'],
    interior: 'wooden',
    variants: [
      { type: 'house', noun: 'yayla evi' },
      { type: 'guesthouse', noun: 'ahşap bungalov' },
      { type: 'house', noun: 'çay bahçeleri arasında kulübe' },
    ],
    subtitles: ["Ayder Yaylası'nda", 'Çay bahçeleri manzaralı', 'Fırtına Deresi kenarında', 'Doğanın içinde'],
    locationAmenities: ['waterfront'],
    blurb: 'Karadeniz yaylalarında, yemyeşil çay bahçeleri ve sis dolu vadilerle çevrili ahşap bir yuva.',
  },
  {
    city: 'Sapanca', country: 'Türkiye', lat: 40.69, lng: 30.27, cats: ['lakefront', 'tiny-homes', 'cabins'], basePrice: 3600,
    photoQueries: ['Lake Sapanca', 'Sapanca lake shore'],
    stayQueries: ['Sapanca', 'log cabin'],
    interior: 'wooden',
    variants: [
      { type: 'house', noun: 'göl kenarı bungalov' },
      { type: 'house', noun: 'jakuzili tiny house' },
      { type: 'guesthouse', noun: 'orman içinde ahşap ev' },
    ],
    subtitles: ['Göl manzaralı', 'Jakuzili', 'Orman içinde', "İstanbul'a 1,5 saat"],
    locationAmenities: ['waterfront'],
    blurb: "Sapanca Gölü'ne bakan, ormanla çevrili sakin bir hafta sonu kaçamağı.",
  },
  {
    city: 'Alaçatı', country: 'Türkiye', lat: 38.2814, lng: 26.3741, cats: ['design', 'beach', 'trending'], basePrice: 5400,
    photoQueries: ['Alaçatı windmills', 'Alaçatı street'],
    stayQueries: ['Alaçatı', 'Çeşme house', 'stone house'],
    interior: 'aegean',
    variants: [
      { type: 'house', noun: 'restore edilmiş Rum taş evi' },
      { type: 'hotel', noun: 'butik otelde oda' },
      { type: 'house', noun: 'avlulu taş ev' },
    ],
    subtitles: ['Çarşıya yürüme mesafesinde', 'Yel değirmenlerine yakın', 'Avlulu', 'Sörf plajına 5 dk'],
    locationAmenities: [],
    blurb: "Taş evleri, renkli pencereleri ve yel değirmenleriyle bilinen Alaçatı'nın dar sokaklarında.",
  },
  {
    city: 'Fethiye', country: 'Türkiye', lat: 36.6214, lng: 29.1164, cats: ['camping', 'beach', 'tropical'], basePrice: 2900,
    photoQueries: ['Ölüdeniz lagoon', 'Fethiye harbour'],
    stayQueries: ['Fethiye hotel', 'Ölüdeniz hotel'],
    interior: 'seaside',
    variants: [
      { type: 'guesthouse', noun: 'Kabak koyunda bungalov' },
      { type: 'house', noun: "Ölüdeniz'de havuzlu villa" },
      { type: 'guesthouse', noun: 'glamping çadırı' },
    ],
    subtitles: ["Ölüdeniz'e 10 dk", 'Likya Yolu üzerinde', 'Koy manzaralı', 'Yamaç paraşütü noktasına yakın'],
    locationAmenities: ['beachfront'],
    blurb: "Ölüdeniz lagünü, Kelebekler Vadisi ve Likya Yolu'nun başlangıcına yakın.",
  },
  {
    city: 'Paris', country: 'Fransa', lat: 48.8566, lng: 2.3522, cats: ['design', 'icons', 'trending'], basePrice: 7200,
    photoQueries: ['Eiffel Tower Paris', 'Montmartre street'],
    stayQueries: ['Paris apartment', 'Haussmann building', 'Paris hotel'],
    interior: 'urban',
    variants: [
      { type: 'apartment', noun: 'Haussmann tarzı daire' },
      { type: 'apartment', noun: "Montmartre'da çatı katı" },
      { type: 'hotel', noun: "Marais'de butik otel odası" },
      { type: 'apartment', noun: "Saint-Germain'de stüdyo" },
    ],
    subtitles: ['Eyfel Kulesi manzaralı', 'Metroya 2 dakika', "Montmartre'da", 'Seine kıyısına yakın'],
    locationAmenities: [],
    blurb: "Paris'in tarihi semtlerinden birinde; müzeler, kafeler ve Seine kıyısı yürüme mesafesinde.",
  },
  {
    city: 'Loire', country: 'Fransa', lat: 47.4, lng: 0.7, cats: ['castles', 'countryside'], basePrice: 9800,
    photoQueries: ['Château de Chambord', 'Château de Chenonceau'],
    stayQueries: ['Château Loire hotel', 'château Loire'],
    interior: 'castle',
    variants: [
      { type: 'house', noun: 'şato' },
      { type: 'guesthouse', noun: 'bağ evi' },
      { type: 'house', noun: 'tarihi malikane' },
    ],
    subtitles: ['Bağların ortasında', "Chambord'a 20 dk", 'Tarihi şato', 'Nehir kenarında'],
    locationAmenities: ['waterfront'],
    blurb: "Rönesans şatoları ve üzüm bağlarıyla ünlü Loire Vadisi'nde.",
  },
  {
    city: 'Toskana', country: 'İtalya', lat: 43.35, lng: 11.3, cats: ['countryside', 'pools', 'mansions'], basePrice: 8100,
    photoQueries: ["Val d'Orcia", 'Tuscany cypress countryside'],
    stayQueries: ['Tuscany villa', 'farmhouse Tuscany'],
    interior: 'farmhouse',
    variants: [
      { type: 'house', noun: 'havuzlu çiftlik evi' },
      { type: 'house', noun: 'taş villa' },
      { type: 'guesthouse', noun: 'agriturismo odası' },
    ],
    subtitles: ['Selvi ağaçlı tepelerde', 'Bağ manzaralı', "Siena'ya 30 dk", 'Özel havuzlu'],
    locationAmenities: [],
    blurb: 'Selvi ağaçlı yolları, bağları ve ortaçağ kasabalarıyla Toskana kırsalında.',
  },
  {
    city: 'Santorini', country: 'Yunanistan', lat: 36.3932, lng: 25.4615, cats: ['amazing-views', 'omg', 'pools'], basePrice: 10200,
    photoQueries: ['Oia Santorini', 'Santorini caldera'],
    stayQueries: ['Santorini house', 'Santorini hotel'],
    interior: 'seaside',
    variants: [
      { type: 'house', noun: 'kaldera manzaralı mağara ev' },
      { type: 'hotel', noun: 'jakuzili suit' },
      { type: 'house', noun: 'beyaz kubbeli villa' },
    ],
    subtitles: ['Kaldera manzaralı', 'Gün batımı manzaralı', "Oia'da", 'Jakuzili teras'],
    locationAmenities: [],
    blurb: 'Volkanik kalderaya bakan, beyaz evleri ve gün batımıyla ünlü Oia yamaçlarında.',
  },
  {
    city: 'Bali', country: 'Endonezya', lat: -8.5069, lng: 115.2625, cats: ['tropical', 'pools', 'design'], basePrice: 4400,
    photoQueries: ['Tegallalang rice terrace', 'Ubud Bali'],
    stayQueries: ['Bali villa', 'Ubud hotel'],
    interior: 'tropical',
    variants: [
      { type: 'house', noun: 'pirinç tarlası manzaralı villa' },
      { type: 'guesthouse', noun: 'bambu bungalov' },
      { type: 'house', noun: 'sonsuzluk havuzlu villa' },
    ],
    subtitles: ['Pirinç teraslarına bakan', 'Ubud merkezine 10 dk', 'Sonsuzluk havuzlu', 'Ormanın içinde'],
    locationAmenities: [],
    blurb: "Ubud'un pirinç terasları ve tapınakları arasında, tropik bir ormanın içinde.",
  },
  {
    city: 'Zermatt', country: 'İsviçre', lat: 46.0207, lng: 7.7491, cats: ['skiing', 'amazing-views', 'cabins'], basePrice: 12500,
    photoQueries: ['Zermatt Matterhorn', 'Zermatt village'],
    stayQueries: ['Zermatt hotel', 'Zermatt chalets', 'ski chalet'],
    interior: 'chalet',
    variants: [
      { type: 'house', noun: 'Matterhorn manzaralı şale' },
      { type: 'apartment', noun: 'dağ evi dairesi' },
      { type: 'house', noun: 'ahşap şale' },
    ],
    subtitles: ['Matterhorn manzaralı', 'Teleferiğe 3 dk', 'Kayakla giriş/çıkış', 'Şömineli'],
    locationAmenities: ['ski-in'],
    blurb: "Matterhorn'un eteğinde, araç trafiğine kapalı Alp köyü Zermatt'ta.",
  },
  {
    city: 'Tulum', country: 'Meksika', lat: 20.2114, lng: -87.4654, cats: ['tropical', 'beach', 'omg'], basePrice: 5600,
    photoQueries: ['Tulum ruins beach', 'Tulum beach'],
    stayQueries: ['Tulum hotel', 'bungalow'],
    interior: 'tropical',
    variants: [
      { type: 'guesthouse', noun: 'sahilde cabaña' },
      { type: 'house', noun: 'orman içinde villa' },
      { type: 'hotel', noun: 'butik eko-otel odası' },
    ],
    subtitles: ['Plaja 2 dakika', "Cenote'lara yakın", 'Orman içinde', 'Maya kalıntılarına 10 dk'],
    locationAmenities: ['beachfront'],
    blurb: "Karayip kıyısında, Maya kalıntıları ve cenote'lara yakın bir sahil kasabasında.",
  },
]

const COMMON_AMENITIES: AmenityKey[] = [
  'kitchen', 'washer', 'dryer', 'ac', 'heating', 'workspace', 'tv', 'hot-tub',
  'parking', 'ev-charger', 'gym', 'bbq', 'co-alarm', 'pets', 'self-checkin',
]

const FIRST_NAMES = [
  'Elif', 'Mert', 'Zeynep', 'Can', 'Ayşe', 'Burak', 'Deniz', 'Ece',
  'Kerem', 'Selin', 'Luca', 'Camille', 'Nikos', 'Made', 'Anna', 'Diego',
]
const LANGS = ['Türkçe', 'İngilizce', 'Almanca', 'Fransızca', 'İtalyanca', 'İspanyolca', 'Yunanca']
const WORKS = ['Mimar', 'Öğretmen', 'Şef', 'Fotoğrafçı', 'Yazılım geliştirici', 'Seyahat yazarı']

const HOST_HOME: Record<string, string> = {
  Luca: 'Toskana',
  Camille: 'Paris',
  Nikos: 'Santorini',
  Made: 'Bali',
  Anna: 'Zermatt',
  Diego: 'Tulum',
}

export const HOSTS: Host[] = FIRST_NAMES.map((name, i) => {
  const joined = rng.int(2012, 2023)
  return {
    id: `h${i + 1}`,
    name,
    avatar: avatar(i + 3),
    joinedYear: joined,
    isSuperhost: rng.bool(0.55),
    responseRate: rng.int(90, 100),
    responseTime: rng.pick(['bir saat içinde', 'birkaç saat içinde', 'bir gün içinde']),
    languages: rng.sample(LANGS, rng.int(1, 3)),
    bio: `Merhaba, ben ${name}! Misafirlerimi ağırlamayı ve onlara bölgenin saklı köşelerini göstermeyi seviyorum. Konaklamanız boyunca her ihtiyacınızda bana ulaşabilirsiniz.`,
    reviewsCount: rng.int(12, 900),
    rating: rng.float(4.6, 5, 2),
    yearsHosting: 2026 - joined,
    work: rng.pick(WORKS),
    livesIn: HOST_HOME[name] ?? pickCyclic(CITIES.slice(0, 9), i).city,
  }
})

const hostFor = (city: string): Host => {
  const local = HOSTS.filter((h) => h.livesIn === city)
  return local.length > 0 ? rng.pick(local) : rng.pick(HOSTS.slice(0, 10))
}

const REVIEW_TEXTS: Record<InteriorKind | 'any', string[]> = {
  any: [
    'Fotoğraflarda göründüğü gibiydi, ev tertemizdi ve ev sahibi çok ilgiliydi.',
    'Giriş süreci çok kolaydı. Ev sahibimiz önerileriyle tatilimizi güzelleştirdi.',
    'İletişim çok hızlıydı, tüm sorularımıza anında yanıt aldık.',
  ],
  seaside: ['Sabah kahvesini deniz manzarasıyla içmek paha biçilemezdi.', 'Havuz ve teras harikaydı, plaj da çok yakındı.'],
  aegean: ['Taş evin serinliği ve avlusu çok keyifliydi, çarşıya yürüyerek gittik.'],
  urban: ['Konum mükemmeldi, metroya ve restoranlara yürüme mesafesindeydi.', 'Şehrin ortasında olmasına rağmen çok sessizdi.'],
  cave: ['Mağara odada uyumak muhteşem bir deneyimdi. Sabah terastan balonları izledik!'],
  chalet: ['Gün boyu kaydıktan sonra şöminenin başında dinlenmek harikaydı.', 'Pistlere çok yakındı, ekipmanları bırakacak yer de vardı.'],
  wooden: ['Ahşap evin kokusu ve doğanın sesi tam aradığımız huzurdu.', 'Gölün ve ormanın manzarası nefes kesiciydi.'],
  castle: ['Bir şatoda uyumak çocukluk hayalimdi, beklentilerimizi aştı.'],
  farmhouse: ['Bağların arasında gün batımı ve ev sahibinin zeytinyağı unutulmazdı.'],
  tropical: ['Havuzdan tropik ormanı izlemek inanılmazdı, sabahları kuş sesleriyle uyandık.'],
}
const REVIEW_AUTHORS = ['Ahmet', 'Sophie', 'Merve', 'James', 'Oğuz', 'Lena', 'Gizem', 'Marco', 'Ceren', 'Tom', 'Yasemin', 'Hana']

const generateBookedOffsets = (): BookedOffset[] =>
  Array.from({ length: rng.int(1, 4) }, () => {
    const start = rng.int(3, 80)
    return { start, end: start + rng.int(2, 6) }
  })

const LOCATIVE: Record<string, string> = {
  İstanbul: "'da", Bodrum: "'da", Kaş: "'ta", Kapadokya: "'da", Uludağ: "'da", Rize: "'de", Sapanca: "'da", Alaçatı: "'da",
  Fethiye: "'de", Paris: "'te", Loire: "'da", Toskana: "'da", Santorini: "'de", Bali: "'de", Zermatt: "'ta", Tulum: "'da",
}

const cap = (s: string): string => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1)

export const LISTINGS: ListingRecord[] = []
export const REVIEWS: Review[] = []

let n = 0
for (const c of CITIES) {
  const perCity = rng.int(7, 8)
  for (let i = 0; i < perCity; i++) {
    n++
    const id = `l${n}`
    const variant = pickCyclic(c.variants, i)
    const propertyType = variant.type
    const placeType = propertyType === 'hotel' ? 'room' : 'entire'
    const bedrooms = placeType === 'room' ? 1 : rng.int(1, 5)
    const beds = bedrooms + rng.int(0, 2)
    const cats = rng.sample(c.cats, rng.int(1, c.cats.length))
    const amenities = Array.from(
      new Set<AmenityKey>([
        'wifi',
        'smoke-alarm',
        ...rng.sample(COMMON_AMENITIES, rng.int(6, 11)),
        ...c.locationAmenities,
        ...(cats.includes('pools') ? (['pool'] as AmenityKey[]) : []),
        ...(cats.includes('skiing') || c.interior === 'chalet' ? (['fireplace', 'heating'] as AmenityKey[]) : []),
        ...(c.interior === 'tropical' || c.interior === 'seaside' ? (['ac'] as AmenityKey[]) : []),
      ]),
    ).filter((a) => !(a === 'ac' && c.interior === 'chalet'))
    const price = Math.round((c.basePrice * rng.float(0.6, 1.8) * (placeType === 'room' ? 0.55 : 1)) / 50) * 50
    const reviewsCount = rng.int(0, 420)
    const rating = reviewsCount === 0 ? 0 : rng.float(4.3, 5, 2)
    const host = hostFor(c.city)

    LISTINGS.push({
      id,
      title: cap(/'(da|de|ta|te)\b/.test(variant.noun) ? `${c.city}, ${variant.noun}` : `${c.city}${LOCATIVE[c.city] ?? "'da"} ${variant.noun}`),
      subtitle: pickCyclic(c.subtitles, i),
      description:
        `${c.blurb} Bu ${placeType === 'entire' ? 'mekanın tamamı' : 'özel oda'} size unutulmaz bir konaklama sunuyor.\n\n` +
        'Mekan\nGün ışığı alan yaşam alanı, özenle seçilmiş mobilyalar ve konforlu yataklarla tasarlandı.\n\n' +
        'Misafir erişimi\nMisafirler mekanın tamamına ve dış alanlara erişebilir. Giriş bilgileri rezervasyon sonrası paylaşılır.\n\n' +
        "Dikkat edilmesi gerekenler\nLütfen saat 22:00'den sonra komşulara saygı gösteriniz. Evde sigara içilmesine izin verilmez.",
      city: c.city,
      country: c.country,
      coords: { lat: c.lat + rng.float(-0.04, 0.04, 4), lng: c.lng + rng.float(-0.05, 0.05, 4) },
      categories: cats,
      propertyType,
      placeType,
      images: Array.from({ length: 6 }, () => PLACEHOLDER),
      pricePerNight: price,
      cleaningFee: Math.round((price * rng.float(0.15, 0.4)) / 10) * 10,
      serviceFeeRate: 0.14,
      currency: 'TRY',
      rating,
      reviewsCount,
      ratingBreakdown: {
        cleanliness: rng.float(4.5, 5, 1),
        accuracy: rng.float(4.5, 5, 1),
        checkIn: rng.float(4.6, 5, 1),
        communication: rng.float(4.6, 5, 1),
        location: rng.float(4.4, 5, 1),
        value: rng.float(4.3, 5, 1),
      },
      maxGuests: Math.max(2, beds * 2 - rng.int(0, 1)),
      bedrooms,
      beds,
      baths: Math.max(1, Math.ceil(bedrooms / 2) + rng.int(0, 1)),
      amenities,
      hostId: host.id,
      isGuestFavorite: rating >= 4.85 && reviewsCount > 20,
      instantBook: rng.bool(0.6),
      minNights: rng.pick([1, 1, 2, 2, 3]),
      distanceKm: rng.int(15, 1800),
      bookedOffsets: generateBookedOffsets(),
      houseRules: ['Giriş: 15:00 sonrası', 'Çıkış: 11:00 öncesi', `En fazla ${beds * 2} misafir`, 'Parti veya etkinlik yapılamaz', 'Sigara içilmez'],
      cancellationPolicy: rng.pick(['flexible', 'moderate', 'strict'] as const),
    })

    const texts = [...REVIEW_TEXTS.any, ...REVIEW_TEXTS[c.interior]]
    const reviewN = Math.min(reviewsCount, rng.int(4, 10))
    for (let r = 0; r < reviewN; r++) {
      REVIEWS.push({
        id: `${id}-r${r}`,
        listingId: id,
        author: rng.pick(REVIEW_AUTHORS),
        avatar: avatar(rng.int(20, 69)),
        location: rng.pick(['İstanbul, Türkiye', 'Berlin, Almanya', 'Londra, Birleşik Krallık', 'Ankara, Türkiye', 'Milano, İtalya', '']),
        date: addDays(REVIEW_REFERENCE_DATE, -rng.int(5, 600)),
        rating: rng.pick([5, 5, 5, 4, 5, 4]),
        text: rng.pick(texts),
      })
    }
  }
}

export const EXPERIENCE_QUERIES: Record<string, string[]> = {}

interface ExperienceSeed {
  title: string
  city: string
  category: string
  queries: string[]
  description: string
  includes: string[]
  meetingPoint: string
  slots: string[]
}

const EXPERIENCE_SEEDS: ExperienceSeed[] = [
  { title: 'Kapadokya üzerinde gün doğumu balon turu', city: 'Kapadokya', category: 'Macera', queries: ['hot air balloons Cappadocia sunrise', 'Cappadocia hot air balloons', 'Göreme balloons'], description: 'Gün doğarken peri bacalarının üzerinde süzülün. Uçuş yaklaşık 1 saat sürer, iniş sonrası geleneksel kutlama yapılır.', includes: ['Otelden alış ve bırakış', 'Uçuş öncesi hafif kahvaltı', 'Uçuş sertifikası', 'Sigorta'], meetingPoint: 'Göreme kasaba merkezi (otel transferi dahil)', slots: ['05:00', '05:30'] },
  { title: 'Kadıköy sokak lezzetleri yürüyüşü', city: 'İstanbul', category: 'Yemek', queries: ['Kadıköy market Istanbul', 'Kadıköy Istanbul street', 'Turkish street food'], description: 'Kadıköy çarşısında esnafla tanışın; midye dolmadan kokoreçe, lokumdan Türk kahvesine 10 farklı lezzet tadın.', includes: ['10 tadım durağı', 'Türk kahvesi', 'Rehber'], meetingPoint: 'Kadıköy iskelesi önü', slots: ['11:00', '17:00'] },
  { title: 'Ege usulü zeytinyağlı yemek atölyesi', city: 'Alaçatı', category: 'Yemek', queries: ['Turkish meze olive oil dishes', 'Turkish meze', 'olive oil Aegean'], description: 'Bahçeden toplanan otlarla Ege mezeleri ve zeytinyağlıları hazırlayın, ardından hep birlikte sofraya oturun.', includes: ['Tüm malzemeler', 'Tarif kitapçığı', 'Öğle yemeği ve içecek'], meetingPoint: 'Alaçatı çarşı girişi', slots: ['10:00', '15:00'] },
  { title: "Kaş'ta tüplü dalış başlangıç dersi", city: 'Kaş', category: 'Spor', queries: ['scuba diving Kaş', 'scuba diving Turkey', 'Kaş underwater'], description: 'Deneyim gerektirmez. Havuzda kısa eğitimin ardından eğitmeninizle birlikte 12 metreye kadar dalış yapın.', includes: ['Tüm ekipman', 'Sertifikalı eğitmen', 'Tekne ve öğle yemeği'], meetingPoint: 'Kaş limanı dalış teknesi', slots: ['09:00'] },
  { title: "Montmartre'da sulu boya resim", city: 'Paris', category: 'Sanat', queries: ['Place du Tertre painters Montmartre', 'Montmartre street', 'Sacré-Cœur Montmartre'], description: 'Ressamlar meydanında yerel bir sanatçıyla Paris çatılarını sulu boyayla resmedin.', includes: ['Boya ve kağıt', 'Kahve ve kruvasan', 'Eseriniz size kalır'], meetingPoint: 'Place du Tertre', slots: ['10:00', '14:00'] },
  { title: 'Toskana bağlarında şarap tadımı', city: 'Toskana', category: 'Yemek', queries: ['Chianti vineyard', 'Tuscany vineyard', 'Chianti'], description: 'Aile işletmesi bir bağda üretim sürecini öğrenin, peynir ve zeytinyağı eşliğinde 5 farklı şarap tadın.', includes: ['5 şarap tadımı', 'Peynir ve zeytinyağı tabağı', 'Bağ turu'], meetingPoint: 'Greve in Chianti meydanı', slots: ['11:00', '16:00'] },
  { title: 'Bodrum koylarında tekne turu', city: 'Bodrum', category: 'Doğa', queries: ['gulet Bodrum', 'Bodrum boat', 'Bodrum bay'], description: 'Geleneksel bir gulette gün boyu koy koy gezin, berrak sularda yüzün ve teknede pişen öğle yemeğinin tadını çıkarın.', includes: ['Öğle yemeği', 'Şnorkel ekipmanı', 'Soft içecekler'], meetingPoint: 'Bodrum Marina, iskele 3', slots: ['10:00'] },
  { title: "Bali'de pirinç teraslarında yoga", city: 'Bali', category: 'Sağlık', queries: ['Jatiluwih rice terraces', 'Tegallalang rice terrace', 'Bali rice field'], description: 'Pirinç teraslarına bakan açık hava platformunda 90 dakikalık yoga ve nefes seansı.', includes: ['Yoga matı', 'Taze hindistan cevizi', 'Transfer'], meetingPoint: 'Ubud Saray önü', slots: ['06:30', '17:00'] },
  { title: "Boğaz'da gün batımı kano turu", city: 'İstanbul', category: 'Spor', queries: ['Bosphorus sunset', 'Bosphorus kayak', 'Bosphorus Istanbul view'], description: "Rumeli Hisarı önünden başlayıp Boğaz'ın sakin koylarında gün batımına kürek çekin.", includes: ['Kano ve can yeleği', 'Eğitmen', 'Çay ve simit'], meetingPoint: 'Bebek sahili', slots: ['17:30'] },
  { title: 'Rize yaylalarında fotoğraf yürüyüşü', city: 'Rize', category: 'Doğa', queries: ['Ayder yaylası', 'Ayder plateau', 'Rize tea plantation'], description: 'Sis bulutları arasındaki yayla evlerini ve çay bahçelerini profesyonel bir fotoğrafçıyla keşfedin.', includes: ['Fotoğraf eğitimi', 'Yayla kahvaltısı', 'Ulaşım'], meetingPoint: 'Ayder Yaylası girişi', slots: ['07:00'] },
]

export const EXPERIENCES: Experience[] = EXPERIENCE_SEEDS.map((e, i) => {
  const id = `e${i + 1}`
  EXPERIENCE_QUERIES[id] = e.queries
  return {
    id,
    title: e.title,
    city: e.city,
    category: e.category,
    image: PLACEHOLDER,
    images: Array.from({ length: 5 }, () => PLACEHOLDER),
    description: e.description,
    includes: e.includes,
    meetingPoint: e.meetingPoint,
    slots: e.slots,
    maxGuests: rng.pick([6, 8, 10, 12]),
    languages: rng.sample(['Türkçe', 'İngilizce', 'Almanca'], rng.int(1, 2)),
    price: rng.int(8, 60) * 100,
    rating: rng.float(4.7, 5, 2),
    reviewsCount: rng.int(20, 1500),
    durationHours: rng.pick([1.5, 2, 3, 4, 6]),
    hostName: rng.pick(FIRST_NAMES),
  }
})

export const SERVICES: Service[] = [
  { id: 's1', title: 'Evinizde Ege mutfağı akşam yemeği', city: 'Bodrum', category: 'Şef', price: 2400, unit: 'kişi', rating: 4.96, reviewsCount: 128, provider: 'Şef Derya', query: 'Turkish meze', image: PLACEHOLDER },
  { id: 's2', title: 'Balon eşliğinde gün doğumu fotoğraf çekimi', city: 'Kapadokya', category: 'Fotoğrafçı', price: 3500, unit: 'çekim', rating: 4.98, reviewsCount: 342, provider: 'Mehmet', query: 'Cappadocia hot air balloons', image: PLACEHOLDER },
  { id: 's3', title: 'Odanızda aromaterapi masajı', city: 'İstanbul', category: 'Masaj', price: 1800, unit: 'seans', rating: 4.91, reviewsCount: 87, provider: 'Ayşe', query: 'massage spa', image: PLACEHOLDER },
  { id: 's4', title: 'Sahilde sabah yogası ve esneme', city: 'Kaş', category: 'Antrenör', price: 900, unit: 'kişi', rating: 4.94, reviewsCount: 64, provider: 'Ece', query: 'yoga beach', image: PLACEHOLDER },
  { id: 's5', title: 'Toskana villasında özel pizza atölyesi', city: 'Toskana', category: 'Şef', price: 2900, unit: 'kişi', rating: 4.97, reviewsCount: 211, provider: 'Luca', query: 'pizza oven', image: PLACEHOLDER },
  { id: 's6', title: 'Eyfel manzaralı çift fotoğraf çekimi', city: 'Paris', category: 'Fotoğrafçı', price: 4200, unit: 'çekim', rating: 4.95, reviewsCount: 503, provider: 'Camille', query: 'Eiffel Tower Paris', image: PLACEHOLDER },
  { id: 's7', title: 'Kayak öncesi özel ısınma ve teknik dersi', city: 'Uludağ', category: 'Antrenör', price: 1500, unit: 'saat', rating: 4.89, reviewsCount: 45, provider: 'Kerem', query: 'Uludağ ski resort', image: PLACEHOLDER },
  { id: 's8', title: 'Bali tarzı geleneksel spa ritüeli', city: 'Bali', category: 'Masaj', price: 1300, unit: 'seans', rating: 4.99, reviewsCount: 389, provider: 'Made', query: 'Bali villa pool', image: PLACEHOLDER },
]

export const CAMPAIGNS: Campaign[] = [
  {
    slug: 'ege-erken-rezervasyon',
    title: 'Ege & Akdeniz Erken Rezervasyon',
    subtitle: 'Yaz tatilini şimdiden planla, %15 avantaj yakala',
    description: 'Bodrum, Kaş, Alaçatı ve Fethiye kıyılarındaki seçili sahil evlerinde erken rezervasyona özel %15 indirim fırsatı.',
    discountRate: 0.15,
    icon: 'Sun',
    category: 'beach',
    cities: ['Bodrum', 'Kaş', 'Alaçatı', 'Fethiye'],
  },
  {
    slug: 'kis-kayak-kacamagi',
    title: 'Kış ve Kayak Kaçamağı',
    subtitle: 'Pistlere sıfır şömineli dağ evlerinde %20 indirim',
    description: 'Uludağ ve Zermatt pistlerine yürüme mesafesindeki şömineli dağ evleri ve ahşap şalelerde sezon indirimi.',
    discountRate: 0.2,
    icon: 'MountainSnow',
    category: 'skiing',
    cities: ['Uludağ', 'Zermatt'],
  },
  {
    slug: 'doga-ve-gol-huzuru',
    title: 'Doğa ve Göl Kenarı Huzuru',
    subtitle: 'Hafta sonu orman ve yayla kaçamaklarında %12 fırsat',
    description: 'Sapanca göl kenarı bungalovları ve Rize yayla evlerinde şehirden uzak, doğayla baş başa konaklama.',
    discountRate: 0.12,
    icon: 'TreePine',
    category: 'cabins',
    cities: ['Sapanca', 'Rize'],
  },
  {
    slug: 'kapadokya-balon-sezonu',
    title: 'Kapadokya Balon Sezonu',
    subtitle: 'Mağara oteller ve teraslı taş evlerde %18 indirim',
    description: 'Gün doğumunda peri bacalarını ve sıcak hava balonlarını terasınızdan izleyin; seçili Kapadokya evlerinde özel fiyatlar.',
    discountRate: 0.18,
    icon: 'Sparkles',
    category: 'omg',
    cities: ['Kapadokya'],
  },
  {
    slug: 'avrupa-kultur-rotasi',
    title: 'Avrupa Kültür ve Tasarım Durakları',
    subtitle: 'Paris, Toskana, Loire ve Santorini seçkisinde %10 indirim',
    description: 'Tarihi sokaklar, şatolar ve Akdeniz manzaralarıyla Avrupa’nın en sevilen duraklarında unutulmaz konaklamalar.',
    discountRate: 0.1,
    icon: 'Landmark',
    category: null,
    cities: ['Paris', 'Toskana', 'Loire', 'Santorini'],
  },
  {
    slug: 'havuzlu-villa-seckisi',
    title: 'Özel Havuzlu Villa Seçkisi',
    subtitle: 'Tropik ve Akdeniz villalarında %22’ye varan fırsat',
    description: 'Bali, Tulum, Bodrum ve Santorini’de yalnızca size ait havuzlu villalarda uzun konaklama avantajı.',
    discountRate: 0.22,
    icon: 'WavesLadder',
    category: 'pools',
    cities: ['Bali', 'Tulum', 'Bodrum', 'Santorini'],
  },
]

export const BANNERS: Banner[] = [
  {
    id: 'b1',
    title: 'Ege & Akdeniz’de %15 erken rezervasyon',
    text: 'Bodrum, Kaş, Alaçatı ve Fethiye’de yazın en sevilen sahil evlerini şimdiden ayırtın.',
    cta: 'Fırsatları incele',
    to: '/s?campaign=ege-erken-rezervasyon',
    icon: 'Sun',
  },
  {
    id: 'b2',
    title: 'Şömineli dağ evleriyle kışa hazır olun',
    text: 'Uludağ ve Zermatt’ta pist kenarı kulübeler ve kayakla giriş-çıkış imkanı sunan şaleler.',
    cta: 'Kayak evlerini gör',
    to: '/s?category=skiing',
    icon: 'MountainSnow',
  },
  {
    id: 'b3',
    title: 'Yerel rehberlerle özgün deneyimler',
    text: 'Kapadokya balon turundan Kadıköy lezzet yürüyüşüne kadar unutulmaz etkinlikler.',
    cta: 'Deneyimleri keşfet',
    to: '/experiences',
    icon: 'Compass',
  },
  {
    id: 'b4',
    title: 'Hafta sonu göl kenarı kaçamağı',
    text: 'Sapanca ve Rize’de doğayla iç içe ahşap bungalovlar ve jakuzili mini evler.',
    cta: 'Kulübeleri incele',
    to: '/s?campaign=doga-ve-gol-huzuru',
    icon: 'TreePine',
  },
]

export const PHOTO_QUERIES: PhotoQueries = {
  interior: INTERIOR_QUERIES,
  generic: GENERIC_INTERIOR,
  experiences: EXPERIENCE_QUERIES,
}
