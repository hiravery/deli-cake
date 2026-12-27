import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  CLASSIC_FILLINGS,
  DESSERT_MENU,
  DessertItem,
  GALLERY_PHOTOS,
  SIGNATURE_FILLINGS
} from './data/menu';

const STORAGE_KEY = 'deli_cake_menu_v5';
const LOCK_KEY = 'deli_cake_admin_lock_v1';
const SECRET_HASH_ROUTE = '#panel-deli-vault';
const PASS_SALT = 'deli-cake-v2:';
const ADMIN_PASS_HASH = '8ffcc7421787ada8218cd9d7e10ca1ad3d1a14d0e208f71981036767a12faed3';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60_000;

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const PHOTO_OPTIONS = [
  { src: 'images/cupcake_177.webp', label: 'Бенто 400 г («просто так»)' },
  { src: 'images/latest_775.webp', label: 'Бенто 600 г (Сникерс)' },
  { src: 'images/kartoshka_248.webp', label: 'Бенто с надписью и цветочками' },
  { src: 'images/latest_766.webp', label: 'Праздничный торт (винтажный)' },
  { src: 'images/latest_778.webp', label: 'Торт с лепестками' },
  { src: 'images/latest_765.webp', label: 'Торт с росписью (подсолнухи)' },
  { src: 'images/cherry_149.webp', label: 'Торт Oreo / Snickers' },
  { src: 'images/medovik_144.webp', label: 'Карамельный медовик (разрез)' },
  { src: 'images/cupcake_178.webp', label: 'Капкейки с ягодами (4 шт.)' },
  { src: 'images/kartoshka_262.webp', label: 'Пирожное «Картошка» (48 г)' },
  { src: 'images/zefir_344.webp', label: 'Домашний зефир' },
  { src: 'images/zefir_225.webp', label: 'Меренговый рулет' },
  { src: 'images/latest_760.webp', label: 'Торт в кружке' },
  { src: 'images/cherry_322.webp', label: 'Трайфлы в стаканчиках' },
  { src: 'images/medovik_128.webp', label: 'Домашний чак-чак' }
];

function askTelegramUrl(item?: DessertItem, flavor?: string): string {
  const text = item
    ? `Здравствуйте, Нелли! Подскажите, пожалуйста, по позиции «${item.name}» (${item.priceLabel})${flavor ? `, начинка: ${flavor}` : ''}.`
    : 'Здравствуйте, Нелли! Хочу задать вопрос по десертам DELI CAKE.';
  return `https://t.me/deli_cake_nell?text=${encodeURIComponent(text)}`;
}

export function App() {
  const [menuItems, setMenuItems] = useState<DessertItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as DessertItem[];
    } catch {
      // ignore
    }
    return DESSERT_MENU;
  });

  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickViewItem, setQuickViewItem] = useState<DessertItem | null>(null);
  const [quickFlavor, setQuickFlavor] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Presentation gallery state (no autoplay)
  const [slideIdx, setSlideIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const maxSlideIdx = Math.max(0, GALLERY_PHOTOS.length - 3);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  // Hidden Admin Panel
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminAuth, setAdminAuth] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [lockUntil, setLockUntil] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(LOCK_KEY) || '0');
    } catch {
      return 0;
    }
  });
  const failedAttempts = useRef(0);
  const secretClicks = useRef({ count: 0, timer: 0 });

  // New item form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<CategoryId, 'all'>>('cakes');
  const [newPrice, setNewPrice] = useState('');
  const [newUnit, setNewUnit] = useState('шт.');
  const [newTag, setNewTag] = useState('Новинка');
  const [newFlavors, setNewFlavors] = useState('Ваниль-клубника, Snickers');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState(PHOTO_OPTIONS[0].src);

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === SECRET_HASH_ROUTE) setAdminOpen(true);
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAdminOpen(true);
      } else if (e.key === 'Escape') {
        setQuickViewItem(null);
        setLightboxOpen(false);
        setAdminOpen(false);
      } else if (lightboxOpen && e.key === 'ArrowRight') {
        setSlideIdx((i) => (i + 1) % GALLERY_PHOTOS.length);
      } else if (lightboxOpen && e.key === 'ArrowLeft') {
        setSlideIdx((i) => (i - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  const handleSecretFooterClick = () => {
    secretClicks.current.count += 1;
    window.clearTimeout(secretClicks.current.timer);
    if (secretClicks.current.count >= 5) {
      secretClicks.current.count = 0;
      setAdminOpen(true);
    } else {
      secretClicks.current.timer = window.setTimeout(() => {
        secretClicks.current.count = 0;
      }, 1500);
    }
  };

  const saveMenu = (next: DessertItem[]) => {
    setMenuItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCat = activeCategory === 'all' || item.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = [item.name, item.description, item.tag ?? '', ...(item.flavors ?? [])]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCategory, menuItems, searchQuery]);

  const openQuickView = (item: DessertItem) => {
    setQuickViewItem(item);
    setQuickFlavor(item.flavors?.[0] ?? '');
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText('+7 953 577-07-37');
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (lockUntil > now) {
      const secs = Math.ceil((lockUntil - now) / 1000);
      setAuthError(`Слишком много попыток. Подождите ${secs} сек.`);
      return;
    }
    const digest = await sha256Hex(PASS_SALT + passInput);
    if (digest === ADMIN_PASS_HASH) {
      failedAttempts.current = 0;
      setAdminAuth(true);
      setAuthError('');
      setPassInput('');
      localStorage.removeItem(LOCK_KEY);
    } else {
      failedAttempts.current += 1;
      if (failedAttempts.current >= MAX_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_MS;
        setLockUntil(until);
        localStorage.setItem(LOCK_KEY, String(until));
        failedAttempts.current = 0;
        setAuthError('Превышен лимит попыток. Доступ заблокирован на 60 секунд.');
      } else {
        setAuthError(`Неверный пароль. Осталось попыток: ${MAX_ATTEMPTS - failedAttempts.current}`);
      }
    }
  };

  const handleAddDessert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice.trim()) return;
    const item: DessertItem = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      name: newName.trim(),
      priceLabel: newPrice.trim(),
      basePrice: parseInt(newPrice.replace(/\D/g, ''), 10) || 1000,
      unit: newUnit.trim() || 'шт.',
      minQty: 1,
      tag: newTag.trim() || undefined,
      image: newImage,
      description: newDesc.trim() || 'Авторский десерт от кондитера Нелли.',
      flavors: newFlavors
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    };
    saveMenu([item, ...menuItems]);
    setNewName('');
    setNewPrice('');
    setNewDesc('');
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="scroll-progress" style={{ scaleX: smoothProgress }} aria-hidden="true" />
      <div className="ambient-bg" aria-hidden="true" />

      <header className="navbar">
        <a href="#top" className="brand">
          <img src="images/logo.webp" alt="Логотип DELI CAKE" className="brand-logo" width={38} height={38} />
          <span className="brand-name">DELI CAKE</span>
        </a>

        <nav className="nav-links" aria-label="Навигация">
          <a href="#gallery">Презентация</a>
          <a href="#menu">Каталог</a>
          <a href="#fillings">Начинки</a>
          <a href="#contact">Контакты</a>
        </nav>

        <a
          href={askTelegramUrl()}
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary btn-sm"
        >
          <MessageCircle size={15} />
          Написать
        </a>
      </header>

      <main id="top" className="container">
        <section className="hero">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-location">
              <Sparkles size={15} />
              Нижний Новгород, кондитер Нелли
            </div>
            <h1 className="hero-title">
              Авторские торты и десерты ручной работы
            </h1>
            <p className="hero-sub">
              Витрина кондитерской DELI CAKE: посмотрите работы, начинки и актуальный прайс — а чтобы обсудить дату и декор, просто напишите Нелли.
            </p>
            <div className="hero-actions">
              <a
                href={askTelegramUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <Send size={16} />
                Написать в Telegram
              </a>
              <a href="#gallery" className="btn btn-glass">
                Смотреть презентацию
              </a>
            </div>
            <div className="hero-stats">
              <div>
                <span className="stat-val">5+ лет</span>
                <span className="stat-label">в кондитерском искусстве</span>
              </div>
              <div>
                <span className="stat-val">18 начинок</span>
                <span className="stat-label">классических и авторских</span>
              </div>
              <div>
                <span className="stat-val">за 7 дней</span>
                <span className="stat-label">оптимальный срок</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero-media"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          >
            <img
              src="images/latest_766.webp"
              alt="Новогодний кремовый торт DELI CAKE С Новым Годом с гирляндой"
              loading="eager"
              width={600}
              height={800}
            />
            <div className="hero-media-caption">
              <div className="hero-caption-text">
                <strong>Новогодний торт «С Новым Годом!»</strong>
                <span>Специально к Новому 2027 году</span>
              </div>
              <a
                href="https://t.me/deli_cake_nell"
                target="_blank"
                rel="noreferrer"
                className="btn btn-glass btn-sm"
              >
                <Heart size={14} />
                Канал
              </a>
            </div>
          </motion.div>
        </section>

        <section id="gallery" className="section">
          <div className="section-head">
            <h2 className="section-title">Галерея работ</h2>
            <p className="section-desc">
              Презентация из {GALLERY_PHOTOS.length} реальных фотографий канала @deli_cake_nell. Нажмите на слайд, чтобы открыть крупнее.
            </p>
          </div>

          <div className="gallery-stage">
            <div className="gallery-viewport">
              <motion.div
                className="gallery-track"
                animate={{ x: `calc(-${slideIdx} * ((100% - 20px) / 3 + 10px))` }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              >
                {GALLERY_PHOTOS.map((photo, idx) => (
                  <button
                    key={photo.src}
                    type="button"
                    className="gallery-slide-card"
                    onClick={() => {
                      setSlideIdx(idx);
                      setLightboxOpen(true);
                    }}
                    aria-label={`Открыть фото: ${photo.caption}`}
                  >
                    <img src={photo.src} alt={photo.alt} loading="lazy" width={600} height={800} />
                    <span className="gallery-slide-caption">{photo.caption}</span>
                  </button>
                ))}
              </motion.div>

              <button
                type="button"
                className="gallery-nav-btn gallery-nav-prev"
                aria-label="Предыдущие фото"
                onClick={() => setSlideIdx((i) => (i <= 0 ? maxSlideIdx : i - 1))}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="gallery-nav-btn gallery-nav-next"
                aria-label="Следующие фото"
                onClick={() => setSlideIdx((i) => (i >= maxSlideIdx ? 0 : i + 1))}
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="gallery-meta-bar" style={{ padding: '10px 6px 2px' }}>
              <span className="gallery-counter">
                Листайте стрелками или нажмите на любое фото для крупного просмотра
              </span>
              <span className="gallery-counter">
                {GALLERY_PHOTOS.length} фото
              </span>
            </div>
          </div>
        </section>

        <section id="menu" className="section">
          <div className="section-head">
            <h2 className="section-title">Что можно заказать</h2>
            <p className="section-desc">
              Актуальные позиции и ориентиры по стоимости. Нажмите «Спросить», чтобы сразу написать Нелли про нужный десерт.
            </p>
          </div>

          <div className="menu-toolbar">
            <div className="filter-bar" role="tablist" aria-label="Категории десертов" style={{ marginBottom: 0 }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-pill ${activeCategory === cat.id ? 'active' : ''}`}
                  style={{ position: 'relative', background: activeCategory === cat.id ? 'transparent' : undefined }}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {activeCategory === cat.id && (
                    <motion.span
                      layoutId="activeCategoryPill"
                      className="filter-pill-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>{cat.label}</span>
                </button>
              ))}
            </div>

            <div className="search-box">
              <Search size={16} className="search-icon" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск: картошка, бенто, медовик…"
                aria-label="Поиск по каталогу"
              />
            </div>
          </div>

          {filteredMenu.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
              По запросу «{searchQuery}» ничего не найдено.{' '}
              <button
                type="button"
                className="btn btn-glass btn-sm"
                style={{ marginLeft: '8px' }}
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
              >
                Сбросить
              </button>
            </div>
          ) : (
            <div className="menu-grid">
              {filteredMenu.map((item) => (
                <article key={item.id} className="dessert-card">
                  <div
                    className="card-photo-wrap"
                    style={{ cursor: 'pointer' }}
                    onClick={() => openQuickView(item)}
                  >
                    <img src={item.image} alt={item.name} loading="lazy" width={600} height={800} />
                    {item.tag && <span className="card-tag">{item.tag}</span>}
                  </div>

                  <div className="card-body">
                    <div>
                      <h3 className="card-title" style={{ cursor: 'pointer' }} onClick={() => openQuickView(item)}>
                        {item.name}
                      </h3>
                      <div className="card-price">{item.priceLabel}</div>
                      <p className="card-desc">{item.description}</p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {item.flavors && item.flavors.length > 0 && (
                        <div className="flavor-chips">
                          {item.flavors.slice(0, 3).map((fl) => (
                            <span key={fl} className="flavor-chip">{fl}</span>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <a
                          href={askTelegramUrl(item)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                        >
                          <MessageCircle size={14} />
                          Спросить
                        </a>
                        <button
                          type="button"
                          className="btn btn-glass btn-sm"
                          onClick={() => openQuickView(item)}
                        >
                          Подробнее
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="fillings" className="section">
          <div className="section-head">
            <h2 className="section-title">Начинки для тортов</h2>
            <p className="section-desc">
              Актуальный прайс-лист из Telegram-канала @deli_cake_nell. Также можно обсудить своё сочетание коржей и крема.
            </p>
          </div>
          <div className="order-layout">
            <div className="glass-panel">
              <h3 className="card-title" style={{ marginBottom: '4px' }}>Классические начинки</h3>
              <div className="card-price" style={{ marginBottom: '14px' }}>2 500 ₽/кг + оформление</div>
              <div className="flavor-chips">
                {CLASSIC_FILLINGS.map((f) => (
                  <span key={f} className="flavor-chip">{f}</span>
                ))}
              </div>
            </div>
            <div className="glass-panel">
              <h3 className="card-title" style={{ marginBottom: '4px' }}>Особые (авторские) начинки</h3>
              <div className="card-price" style={{ marginBottom: '14px' }}>2 700 ₽/кг + оформление</div>
              <div className="flavor-chips">
                {SIGNATURE_FILLINGS.map((f) => (
                  <span key={f} className="flavor-chip">{f}</span>
                ))}
              </div>
              <p className="card-desc" style={{ marginTop: '14px' }}>
                Карамельный медовик — <strong>3 000 ₽/кг</strong>.
              </p>
            </div>
          </div>
        </section>

        <section id="contact" className="section">
          <div className="order-layout">
            <div className="glass-panel">
              <h2 className="section-title" style={{ marginBottom: '12px' }}>
                Кондитер Нелли
              </h2>
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                Более 5 лет я создаю десерты в Нижнем Новгороде — от уютных бенто-тортов и пирожных «Картошка» до праздничных тортов с ручной росписью.
              </p>

              <div className="info-list">
                <div className="info-item">
                  <div className="info-icon"><MapPin size={18} /></div>
                  <div>
                    <strong>Нижний Новгород</strong>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      Самовывоз и доставка обсуждаются лично
                    </div>
                  </div>
                </div>
                <div className="info-item">
                  <div className="info-icon"><Clock size={18} /></div>
                  <div>
                    <strong>Лучше писать заранее</strong>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      Оптимально за неделю, особенно для сложного декора
                    </div>
                  </div>
                </div>
                <div className="info-item">
                  <div className="info-icon"><Gift size={18} /></div>
                  <div>
                    <strong>Подарочная упаковка</strong>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      Прозрачные коробки, атласные ленты и мини-открытка
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <h2 className="section-title" style={{ marginBottom: '8px' }}>
                  Спросить или обсудить идею
                </h2>
                <p style={{ color: 'var(--ink-muted)', margin: 0, fontSize: '0.94rem' }}>
                  Не нужно заполнять длинные формы — просто напишите в Telegram или WhatsApp, и Нелли поможет выбрать начинку, вес и декор под ваш повод.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <a
                  href={askTelegramUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <Send size={16} />
                  Написать в Telegram (@deli_cake_nell)
                </a>
                <a
                  href="https://wa.me/79535770737"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-glass"
                >
                  <MessageCircle size={16} />
                  Написать в WhatsApp
                </a>
                <button type="button" className="btn btn-glass" onClick={handleCopyPhone}>
                  {copiedPhone ? <Check size={16} /> : <Copy size={16} />}
                  {copiedPhone ? 'Номер скопирован' : 'Скопировать телефон: +7 953 577-07-37'}
                </button>
              </div>

              <div className="info-item" style={{ marginTop: '4px' }}>
                <div className="info-icon"><Phone size={18} /></div>
                <div>
                  <strong>+7 953 577-07-37</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    Все вопросы, даты и детали оформления
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="container footer">
        <button type="button" className="footer-brand-btn" onClick={handleSecretFooterClick}>
          © {new Date().getFullYear()} DELI CAKE, Нижний Новгород
        </button>
        <span>Витрина кондитерской · Telegram: @deli_cake_nell</span>
      </footer>

      {/* Quick View Modal */}
      <AnimatePresence>
      {quickViewItem && (
        <motion.div
          className="modal-backdrop"
          onClick={() => setQuickViewItem(null)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="glass-panel modal-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
              <button type="button" className="btn btn-glass btn-sm" onClick={() => setQuickViewItem(null)} aria-label="Закрыть">
                <X size={16} />
              </button>
            </div>
            <div className="quickview-grid">
              <img src={quickViewItem.image} alt={quickViewItem.name} className="quickview-photo" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <h2 className="section-title" style={{ fontSize: '1.9rem' }}>{quickViewItem.name}</h2>
                  <div className="card-price" style={{ fontSize: '1.2rem', marginTop: '4px' }}>
                    {quickViewItem.priceLabel}
                  </div>
                </div>
                <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                  {quickViewItem.description}
                </p>
                {quickViewItem.flavors && quickViewItem.flavors.length > 0 && (
                  <div className="field">
                    <label htmlFor="qv-flavor">Какая начинка интересует?</label>
                    <select id="qv-flavor" value={quickFlavor} onChange={(e) => setQuickFlavor(e.target.value)}>
                      {quickViewItem.flavors.map((fl) => (
                        <option key={fl} value={fl}>{fl}</option>
                      ))}
                    </select>
                  </div>
                )}
                <a
                  href={askTelegramUrl(quickViewItem, quickFlavor)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <Send size={16} />
                  Спросить в Telegram
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Lightbox Modal for Presentation Gallery */}
      {lightboxOpen && (
        <div className="modal-backdrop" onClick={() => setLightboxOpen(false)}>
          <div className="glass-panel modal-card" role="dialog" aria-modal="true" style={{ width: 'min(820px, 100%)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span className="gallery-meta-caption">{GALLERY_PHOTOS[slideIdx].caption}</span>
              <button type="button" className="btn btn-glass btn-sm" onClick={() => setLightboxOpen(false)} aria-label="Закрыть просмотр">
                <X size={16} />
              </button>
            </div>
            <img src={GALLERY_PHOTOS[slideIdx].src} alt={GALLERY_PHOTOS[slideIdx].alt} className="lightbox-img" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
              <button type="button" className="btn btn-glass btn-sm" onClick={() => setSlideIdx((i) => (i - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length)}>
                <ChevronLeft size={16} />
                Назад
              </button>
              <span className="gallery-counter">{slideIdx + 1} / {GALLERY_PHOTOS.length}</span>
              <button type="button" className="btn btn-glass btn-sm" onClick={() => setSlideIdx((i) => (i + 1) % GALLERY_PHOTOS.length)}>
                Вперёд
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Admin Modal */}
      {adminOpen && (
        <div className="modal-backdrop">
          <div className="glass-panel modal-card" role="dialog" aria-modal="true">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 className="section-title" style={{ fontSize: '1.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={20} />
                Управление витриной
              </h2>
              <button
                type="button"
                className="btn btn-glass btn-sm"
                onClick={() => {
                  setAdminOpen(false);
                  if (window.location.hash === SECRET_HASH_ROUTE) {
                    window.history.replaceState(null, '', window.location.pathname);
                  }
                }}
                aria-label="Закрыть"
              >
                <X size={16} />
              </button>
            </div>

            {!adminAuth ? (
              <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="field">
                  <label htmlFor="admin-pass">Пароль администратора</label>
                  <input
                    id="admin-pass"
                    type="password"
                    autoComplete="current-password"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    placeholder="Введите пароль"
                  />
                </div>
                {authError && <span className="error-text">{authError}</span>}
                <button type="submit" className="btn btn-primary">Войти</button>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <form onSubmit={handleAddDessert} className="form-grid">
                  <div className="field field-full">
                    <label htmlFor="new-name">Название</label>
                    <input id="new-name" type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="new-cat">Категория</label>
                    <select id="new-cat" value={newCategory} onChange={(e) => setNewCategory(e.target.value as Exclude<CategoryId, 'all'>)}>
                      <option value="bento">Бенто-торты</option>
                      <option value="cakes">Торты на заказ</option>
                      <option value="cupcakes">Капкейки и трайфлы</option>
                      <option value="desserts">Десерты и подарки</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="new-price">Цена</label>
                    <input id="new-price" type="text" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="1 500 ₽ / шт." />
                  </div>
                  <div className="field">
                    <label htmlFor="new-unit">Единица</label>
                    <input id="new-unit" type="text" value={newUnit} onChange={(e) => setNewUnit(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="new-tag">Бейдж</label>
                    <input id="new-tag" type="text" value={newTag} onChange={(e) => setNewTag(e.target.value)} />
                  </div>
                  <div className="field field-full">
                    <label htmlFor="new-photo">Фотография (WebP)</label>
                    <select id="new-photo" value={newImage} onChange={(e) => setNewImage(e.target.value)}>
                      {PHOTO_OPTIONS.map((p) => (
                        <option key={p.src} value={p.src}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field field-full">
                    <label htmlFor="new-flavors">Начинки (через запятую)</label>
                    <input id="new-flavors" type="text" value={newFlavors} onChange={(e) => setNewFlavors(e.target.value)} />
                  </div>
                  <div className="field field-full">
                    <label htmlFor="new-desc">Описание</label>
                    <textarea id="new-desc" rows={2} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                  </div>
                  <div className="field field-full">
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      <Plus size={16} />
                      Добавить на витрину
                    </button>
                  </div>
                </form>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <strong>Позиции ({menuItems.length})</strong>
                    <button type="button" className="btn btn-glass btn-sm" onClick={() => saveMenu(DESSERT_MENU)}>
                      Сбросить
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {menuItems.map((item) => (
                      <div key={item.id} className="admin-list-row">
                        <span style={{ fontSize: '0.88rem' }}>
                          <strong>{item.name}</strong> — {item.priceLabel}
                        </span>
                        <button type="button" className="btn btn-glass btn-sm" aria-label={`Удалить ${item.name}`} onClick={() => saveMenu(menuItems.filter((i) => i.id !== item.id))}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </MotionConfig>
  );
}
