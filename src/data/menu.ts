export type CategoryId = 'all' | 'bento' | 'cakes' | 'cupcakes' | 'desserts';

export interface DessertItem {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  name: string;
  priceLabel: string;
  basePrice: number;
  unit: string;
  minQty: number;
  description: string;
  image: string;
  tag?: string;
  flavors?: string[];
}

export const CLASSIC_FILLINGS = [
  'Ваниль-клубника',
  'Ваниль-вишня',
  'Snickers',
  'Красный бархат',
  'Дабл шоколад',
  'Клубничный йогурт',
  'Карамель-банан',
  'Медовик',
  'Карамелизированный медовик',
  'Прага',
  'Молочная девочка',
  'Морковный',
  'Лесные ягоды'
];

export const SIGNATURE_FILLINGS = [
  'Пьяная вишня',
  'Шоколадно-кофейный взрыв',
  'Мак–лимон',
  'Фисташка-малина',
  'Oreo'
];

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'Всё меню' },
  { id: 'bento', label: 'Бенто-торты' },
  { id: 'cakes', label: 'Торты на заказ' },
  { id: 'cupcakes', label: 'Капкейки и трайфлы' },
  { id: 'desserts', label: 'Десерты и подарки' }
];

export const GALLERY_PHOTOS: { src: string; alt: string; caption: string }[] = [
  { src: 'images/latest_771.webp', alt: 'Прозрачная коробка с розовой атласной лентой и открыткой', caption: 'Подарочная упаковка с атласной лентой' },
  { src: 'images/latest_766.webp', alt: 'Праздничный кремовый торт С Новым Годом', caption: 'Винтажный декор «С Новым Годом!»' },
  { src: 'images/med_190_1.webp', alt: 'Карамельный медовик со свежими ягодами целиком', caption: 'Карамельный медовик с ягодами' },
  { src: 'images/latest_778.webp', alt: 'Белый кремовый торт с розовыми лепестками', caption: 'Кремовый торт с лепестками и бусинами' },
  { src: 'images/latest_765.webp', alt: 'Торт с ручной росписью подсолнухами', caption: 'Ручная роспись «Подсолнухи»' },
  { src: 'images/med_581_4.webp', alt: 'Ягодный торт в прозрачной коробке с жёлтой лентой', caption: 'Ягодный торт в подарочной коробке' },
  { src: 'images/med_625_4.webp', alt: 'Розовый ягодный торт с розовой лентой', caption: 'Торт с ягодами и розовой лентой' },
  { src: 'images/cupcake_177.webp', alt: 'Бенто-торт с надписью просто так', caption: 'Бенто 400 г в ланч-боксе' },
  { src: 'images/latest_775.webp', alt: 'Бенто Сникерс 600 г', caption: 'Бенто 600 г, начинка Сникерс' },
  { src: 'images/kartoshka_248.webp', alt: 'Лавандовый бенто с цветами', caption: 'Бенто с надписью и мини-цветами' },
  { src: 'images/cherry_149.webp', alt: 'Торт Сникерс с Oreo и орехами', caption: 'Торт с Oreo и орехами' },
  { src: 'images/med_621_1.webp', alt: 'Кусочек медовика на тарелке с кофе', caption: 'Медовик в разрезе к чаю' },
  { src: 'images/cupcake_178.webp', alt: 'Набор из 4 капкейков с ягодами', caption: 'Капкейки со свежими ягодами (4 шт.)' },
  { src: 'images/kartoshka_262.webp', alt: 'Пирожное Картошка эскимо в шоколаде с лентой', caption: 'Пирожное «Картошка» (48 г)' },
  { src: 'images/zefir_225.webp', alt: 'Меренговый рулет с ягодами', caption: 'Меренговый рулет с ягодами' },
  { src: 'images/zefir_344.webp', alt: 'Домашний яблочный зефир на тарелке', caption: 'Домашний яблочный зефир' },
  { src: 'images/latest_760.webp', alt: 'Торт в керамической кружке с золотой надписью', caption: 'Подарочный торт в кружке' },
  { src: 'images/cherry_322.webp', alt: 'Десерты в стаканчиках', caption: 'Трайфлы и десерты в стаканчиках' },
  { src: 'images/medovik_128.webp', alt: 'Домашний чак-чак в меду', caption: 'Домашний чак-чак' }
];

export const DESSERT_MENU: DessertItem[] = [
  {
    id: 'bento-400',
    category: 'bento',
    name: 'Бенто-торт (400 г)',
    priceLabel: '1 300 ₽ / шт.',
    basePrice: 1300,
    unit: 'шт.',
    minQty: 1,
    tag: 'Хит',
    image: 'images/cupcake_177.webp',
    description: 'Любая начинка на ваш выбор. Компактный торт в белом ланч-боксе с надписью.',
    flavors: [...CLASSIC_FILLINGS.slice(0, 6), ...SIGNATURE_FILLINGS.slice(0, 2)]
  },
  {
    id: 'bento-600',
    category: 'bento',
    name: 'Бенто-торт (600 г)',
    priceLabel: '1 600 ₽ / шт.',
    basePrice: 1600,
    unit: 'шт.',
    minQty: 1,
    tag: 'Подарочный',
    image: 'images/latest_775.webp',
    description: 'Любая начинка на ваш выбор. Увеличенный формат с рисунком или винтажным декором.',
    flavors: [...CLASSIC_FILLINGS.slice(0, 6), ...SIGNATURE_FILLINGS.slice(0, 3)]
  },
  {
    id: 'bento-floral',
    category: 'bento',
    name: 'Бенто с надписью и цветочками',
    priceLabel: 'от 1 300 ₽ / шт.',
    basePrice: 1300,
    unit: 'шт.',
    minQty: 1,
    image: 'images/kartoshka_248.webp',
    description: 'Цветной крем-чиз с длинной надписью и мини-цветами ручной работы в подарочной коробке.',
    flavors: ['Ваниль-клубника', 'Красный бархат', 'Snickers', 'Молочная девочка']
  },
  {
    id: 'cake-classic',
    category: 'cakes',
    name: 'Классический торт (обычные начинки)',
    priceLabel: '2 500 ₽/кг + декор',
    basePrice: 2500,
    unit: 'кг',
    minQty: 2,
    tag: 'На заказ',
    image: 'images/latest_766.webp',
    description: '13 классических начинок на выбор. Декор оплачивается отдельно по сложности оформления.',
    flavors: CLASSIC_FILLINGS
  },
  {
    id: 'cake-signature',
    category: 'cakes',
    name: 'Торт с особой (авторской) начинкой',
    priceLabel: '2 700 ₽/кг + декор',
    basePrice: 2700,
    unit: 'кг',
    minQty: 2,
    tag: 'Авторский',
    image: 'images/latest_778.webp',
    description: 'Премиальные начинки: «Пьяная вишня», «Шоколадно-кофейный взрыв», «Мак–лимон», «Фисташка-малина», Oreo.',
    flavors: SIGNATURE_FILLINGS
  },
  {
    id: 'cake-medovik',
    category: 'cakes',
    name: 'Карамельный медовик',
    priceLabel: '3 000 ₽/кг',
    basePrice: 3000,
    unit: 'кг',
    minQty: 2,
    tag: 'Хит',
    image: 'images/med_190_1.webp',
    description: 'Тончайшие медовые коржи, два вида крема (сметанный и карамельный) и орехи.',
    flavors: ['Карамельный медовик', 'Медовик с ягодами']
  },
  {
    id: 'cake-sunflowers',
    category: 'cakes',
    name: 'Торт с ручной росписью',
    priceLabel: 'от 2 500 ₽/кг + декор',
    basePrice: 2500,
    unit: 'кг',
    minQty: 2,
    image: 'images/latest_765.webp',
    description: 'Художественная роспись кремом (подсолнухи, лилии, цветы). Срок заказа — минимум за неделю.',
    flavors: [...CLASSIC_FILLINGS.slice(0, 4), ...SIGNATURE_FILLINGS.slice(0, 2)]
  },
  {
    id: 'cake-snickers',
    category: 'cakes',
    name: 'Торт Oreo / Snickers с орехами',
    priceLabel: '2 500–2 700 ₽/кг + декор',
    basePrice: 2700,
    unit: 'кг',
    minQty: 2,
    image: 'images/cherry_149.webp',
    description: 'Шоколадный бисквит, карамель, орехи или чизкейк с печеньем Oreo и карамельной тоффи.',
    flavors: ['Oreo (2 700 ₽/кг)', 'Snickers (2 500 ₽/кг)']
  },
  {
    id: 'cupcakes',
    category: 'cupcakes',
    name: 'Капкейки',
    priceLabel: '250 ₽ / шт.',
    basePrice: 250,
    unit: 'шт.',
    minQty: 4,
    tag: 'От 4 шт.',
    image: 'images/cupcake_178.webp',
    description: 'Воздушные капкейки с кремовой шапочкой. Минимальный заказ — 4 шт. (1 000 ₽).',
    flavors: ['Ваниль-клубника', 'Ваниль-вишня', 'Snickers', 'Дабл шоколад', 'Красный бархат']
  },
  {
    id: 'trifles',
    category: 'cupcakes',
    name: 'Трайфлы (250 г)',
    priceLabel: '300 ₽ / шт.',
    basePrice: 300,
    unit: 'шт.',
    minQty: 4,
    tag: 'От 4 шт.',
    image: 'images/cherry_322.webp',
    description: 'Порционный десерт в стаканчике (250 г). Любая начинка на выбор. Набор 6 шт. — 1 800 ₽ + декор.',
    flavors: [...CLASSIC_FILLINGS.slice(0, 5), ...SIGNATURE_FILLINGS.slice(0, 2)]
  },
  {
    id: 'kartoshka',
    category: 'desserts',
    name: 'Пирожное «Картошка» (48 г)',
    priceLabel: '150 ₽ / шт.',
    basePrice: 150,
    unit: 'шт.',
    minQty: 4,
    tag: 'От 4 шт.',
    image: 'images/kartoshka_262.webp',
    description: 'Минимальный заказ — 4 шт. (600 ₽ + декор). В гладкой глазури с золотыми брызгами.',
    flavors: ['Красный бархат', 'Ванильные со сгущёнкой', 'Шоколадные', 'Сникерс с орешками']
  },
  {
    id: 'meringue-roll',
    category: 'desserts',
    name: 'Меренговый рулет',
    priceLabel: '2 500 ₽ / шт.',
    basePrice: 2500,
    unit: 'шт.',
    minQty: 1,
    image: 'images/zefir_225.webp',
    description: 'Хрустящая меренга, нежный сливочный крем и свежие ягоды. Продаётся целиком за штуку.',
    flavors: ['Клубника-малина', 'Фисташка-малина']
  },
  {
    id: 'chak-chak',
    category: 'desserts',
    name: 'Домашний чак-чак',
    priceLabel: 'по запросу',
    basePrice: 650,
    unit: 'порция',
    minQty: 1,
    image: 'images/medovik_128.webp',
    description: 'Золотистый хрустящий чак-чак в ароматной медовой заливке. Также по запросу доступна шоколадная колбаса (280 г — 450 ₽).',
    flavors: ['Медовый чак-чак', 'Шоколадная колбаса (280 г, 450 ₽)']
  },
  {
    id: 'zefir',
    category: 'desserts',
    name: 'Домашний яблочный зефир',
    priceLabel: '700 ₽ / 6 шт.',
    basePrice: 700,
    unit: 'набор',
    minQty: 1,
    image: 'images/zefir_344.webp',
    description: 'Невесомый натуральный зефир на домашнем яблочном пюре.',
    flavors: ['Яблочный']
  },
  {
    id: 'cake-in-mug',
    category: 'desserts',
    name: 'Торт в кружке',
    priceLabel: 'по запросу',
    basePrice: 1200,
    unit: 'шт.',
    minQty: 1,
    tag: 'Подарок',
    image: 'images/latest_760.webp',
    description: 'Десерт в керамической кружке с золотой надписью и подарочной упаковкой — по индивидуальному запросу.',
    flavors: ['Ваниль-клубника', 'Snickers']
  }
];
