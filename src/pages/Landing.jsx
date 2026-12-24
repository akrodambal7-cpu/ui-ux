/**
 * Landing.jsx — Editorial Meal-First Public Landing Page with Scroll & Plate Animations
 * Inspired by the reference food/meal motion designs (TP5 Section 5)
 * Route: "/"
 */
import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RepitoLogo from '../assets/RepitoLogo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  CalendarIcon,
  UtensilsIcon,
  ShuffleIcon,
  ShoppingCartIcon,
  ShareIcon,
  ArrowUpRightIcon,
  SunIcon,
  MoonIcon,
  CheckIcon,
} from '../assets/icons';
import couscousImg from '../assets/images/couscous.png';
import chorbaImg from '../assets/images/chorba.png';
import tajineImg from '../assets/images/tajine.png';
import mtewemImg from '../assets/images/mtewem.png';
import rechtaImg from '../assets/images/rechta.png';
import mechouiaImg from '../assets/images/mechouia.png';
import makroudImg from '../assets/images/makroud.png';
import taminaImg from '../assets/images/tamina.png';
import lasagnesImg from '../assets/images/lasagnes.png';
import stickerChef from '../assets/images/sticker-chef.png';
import stickerSalad from '../assets/images/sticker-salad.png';
import stickerTajine from '../assets/images/sticker-tajine.png';
import '../styles/Landing.css';

const DISH_CATEGORIES = ['Tous', 'Entrées', 'Plats', 'Desserts'];

const SHOWCASE_DISHES = [
  {
    id: 'dish-couscous',
    name: 'Couscous aux légumes',
    category: 'Plats',
    image: couscousImg,
    desc: 'Semoule fine roulée à la main, légumes de saison et bouillon parfumé.',
  },
  {
    id: 'dish-chorba',
    name: 'Chorba frik',
    category: 'Entrées',
    image: chorbaImg,
    desc: 'Soupe traditionnelle au blé vert concassé, tomates fraîches et coriandre.',
  },
  {
    id: 'dish-tajine',
    name: 'Tajine zitoun',
    category: 'Plats',
    image: tajineImg,
    desc: 'Mijoté fondant aux olives vertes, citrons confits et épices douces.',
  },
  {
    id: 'dish-mechouia',
    name: 'Salade méchouia',
    category: 'Entrées',
    image: mechouiaImg,
    desc: 'Poivrons et tomates grillés au feu, assaisonnés à l’huile d’olive.',
  },
  {
    id: 'dish-rechta',
    name: 'Rechta maison',
    category: 'Plats',
    image: rechtaImg,
    desc: 'Pâtes fines artisanales, sauce blanche à la cannelle et pois chiches.',
  },
  {
    id: 'dish-mtewem',
    name: 'Mtewem',
    category: 'Plats',
    image: mtewemImg,
    desc: 'Boulettes parfumées à l’ail et au cumin dans une sauce onctueuse.',
  },
  {
    id: 'dish-lasagnes',
    name: 'Lasagnes maison',
    category: 'Plats',
    image: lasagnesImg,
    desc: 'Couches fondantes gratinées au four pour un dîner convivial.',
  },
  {
    id: 'dish-makroud',
    name: 'Makroud aux dattes',
    category: 'Desserts',
    image: makroudImg,
    desc: 'Semoule dorée fourrée à la pâte de dattes et nappée de miel.',
  },
  {
    id: 'dish-tamina',
    name: 'Tamina dorée',
    category: 'Desserts',
    image: taminaImg,
    desc: 'Douceur traditionnelle à la semoule grillée, miel et cannelle.',
  },
];

const FEATURES = [
  {
    icon: UtensilsIcon,
    title: 'Catalogue & tags',
    desc: 'Ingrédients, allergènes et régimes organisés simplement.',
  },
  {
    icon: CalendarIcon,
    title: 'Menu de la semaine',
    desc: '7 jours clairs avec déjeuner et dîner.',
  },
  {
    icon: ShuffleIcon,
    title: 'Mode aléatoire',
    desc: 'Complétez les créneaux vides sans répétition.',
  },
  {
    icon: ShoppingCartIcon,
    title: 'Liste de courses',
    desc: 'Ingrédients regroupés par rayon en un clic.',
  },
];

const MARQUEE_ITEMS = [
  { name: 'Couscous', image: couscousImg },
  { name: 'Chorba frik', image: chorbaImg },
  { name: 'Tajine zitoun', image: tajineImg },
  { name: 'Rechta', image: rechtaImg },
  { name: 'Méchouia', image: mechouiaImg },
  { name: 'Mtewem', image: mtewemImg },
  { name: 'Makroud', image: makroudImg },
  { name: 'Tamina', image: taminaImg },
];

const SAMPLE_WEEK = [
  { day: 'Lun', lunch: 'Rechta', dinner: 'Chorba frik' },
  { day: 'Mar', lunch: 'Tajine zitoun', dinner: 'Salade méchouia' },
  { day: 'Mer', lunch: 'Couscous aux légumes', dinner: 'Mtewem' },
  { day: 'Jeu', lunch: 'Lasagnes maison', dinner: 'Chorba frik' },
  { day: 'Ven', lunch: 'Couscous royal', dinner: 'Tamina' },
];

const Landing = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [scrolled, setScrolled] = useState(false);
  const [tabIndicator, setTabIndicator] = useState({ left: 0, width: 0 });
  const pageRef = useRef(null);
  const heroStageRef = useRef(null);
  const tabRefs = useRef({});

  const visibleDishes =
    activeCategory === 'Tous'
      ? SHOWCASE_DISHES.slice(0, 3)
      : SHOWCASE_DISHES.filter((d) => d.category === activeCategory).slice(0, 3);

  /* Preload all dish images so switching tabs is instantaneous */
  useEffect(() => {
    SHOWCASE_DISHES.forEach((dish) => {
      const img = new Image();
      img.src = dish.image;
    });
  }, []);

  /* Sliding underline under the active category tab */
  useLayoutEffect(() => {
    const update = () => {
      const btn = tabRefs.current[activeCategory];
      if (btn) setTabIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [activeCategory]);

  /* Scroll-linked effects: header state, progress bar, plate rotation */
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty('--scroll-y', y.toFixed(1));
        root.style.setProperty('--scroll-progress', max > 0 ? (y / max).toFixed(4) : '0');
        setScrolled(y > 24);
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /* Mouse parallax on the hero plates (desktop pointers only) */
  const handleHeroMove = (e) => {
    const stage = heroStageRef.current;
    if (!stage || e.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width - 0.5;
    const my = (e.clientY - rect.top) / rect.height - 0.5;
    stage.style.setProperty('--mx', mx.toFixed(3));
    stage.style.setProperty('--my', my.toFixed(3));
  };

  const resetHeroMove = () => {
    const stage = heroStageRef.current;
    if (!stage) return;
    stage.style.setProperty('--mx', '0');
    stage.style.setProperty('--my', '0');
  };

  /* Scroll-triggered reveal animations */
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const targets = root.querySelectorAll('[data-reveal], [data-reveal-group]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-page" ref={pageRef}>
      <div className="landing-progress" aria-hidden="true" />

      {/* ── Sticky Header (turns into a glass pill on scroll) ─────── */}
      <header className={`landing-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="landing-brand">
          <RepitoLogo variant="orange" size={38} />
          <span className="landing-brand-name">Repito</span>
        </div>

        <nav className="landing-header-links" aria-label="Sections">
          <a href="#au-menu">Au menu</a>
          <a href="#semaine-type">Semaine type</a>
          <a href="#avantages">Avantages</a>
        </nav>

        <div className="landing-header-actions">
          <button
            type="button"
            className="landing-theme-btn"
            onClick={toggleTheme}
            aria-label={isDark ? 'Activer le thème clair' : 'Activer le thème sombre'}
          >
            {isDark ? <SunIcon size={17} /> : <MoonIcon size={17} />}
          </button>

          {user ? (
            <button
              type="button"
              className="landing-btn-primary"
              onClick={() => navigate(isAdmin ? '/admin' : '/home')}
            >
              <span>Mon espace</span>
              <ArrowUpRightIcon size={14} />
            </button>
          ) : (
            <>
              <button
                type="button"
                className="landing-link-btn"
                onClick={() => navigate('/login')}
              >
                Se connecter
              </button>
              <button
                type="button"
                className="landing-btn-primary"
                onClick={() => navigate('/login?mode=register')}
              >
                <span>S&apos;inscrire</span>
              </button>
            </>
          )}
        </div>
      </header>

      <main className="landing-main">
        {/* ── Open Editorial Hero ────────────────────────────────── */}
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <span className="landing-hero-badge">
              <span className="landing-hero-badge-dot" />
              Planificateur de repas familial
            </span>
            <h1 className="landing-title">
              <span className="title-line">
                <span style={{ '--d': '80ms' }}>Savourez chaque repas.</span>
              </span>
              <span className="title-line title-line--accent">
                <span style={{ '--d': '200ms' }}>Planifiez en famille.</span>
              </span>
            </h1>
            <p className="landing-subtitle">
              Une semaine complète de recettes maison, du déjeuner au dîner,
              avec votre liste de courses prête en quelques secondes.
            </p>

            <div className="landing-hero-cta">
              <button
                type="button"
                className="landing-cta-main"
                onClick={() =>
                  navigate(user ? (isAdmin ? '/admin' : '/home') : '/login?mode=register')
                }
              >
                <span>{user ? 'Ouvrir mon espace' : 'Commencer maintenant'}</span>
                <ArrowUpRightIcon size={16} />
              </button>
              <button
                type="button"
                className="landing-cta-text"
                onClick={() => navigate('/login')}
              >
                Se connecter
              </button>
            </div>
          </div>

          <div
            className="landing-hero-stage"
            aria-hidden="true"
            ref={heroStageRef}
            onPointerMove={handleHeroMove}
            onPointerLeave={resetHeroMove}
          >
            <div className="hero-warm-aura" />
            <div className="hero-orbit" />

            {/* Rotating editorial stamp (inspired by reference video 2) */}
            <div className="hero-stamp-ring">
              <svg viewBox="0 0 120 120" className="hero-stamp-svg">
                <defs>
                  <path
                    id="repitoStampPath"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text className="hero-stamp-text">
                  <textPath href="#repitoStampPath">
                    PLANIFIER • SAVOURER • REPITO •
                  </textPath>
                </text>
              </svg>
              <span className="hero-stamp-center">
                <UtensilsIcon size={16} />
              </span>
            </div>

            <img src={couscousImg} alt="" className="hero-plate-hero" />
            <img src={chorbaImg} alt="" className="hero-plate-accent" />
            <img src={stickerChef} alt="" className="hero-float-sticker" />

            <div className="hero-chip hero-chip--week">
              <CalendarIcon size={15} />
              <span>
                <strong>7 jours</strong> · 14 repas
              </span>
            </div>
            <div className="hero-chip hero-chip--list">
              <span className="hero-chip-check">
                <CheckIcon size={12} />
              </span>
              <span>Liste de courses prête</span>
            </div>
          </div>
        </section>

        {/* ── Infinite dish marquee (full-bleed) ─────────────────── */}
        <div className="landing-marquee" aria-hidden="true">
          <div className="landing-marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={`${item.name}-${idx}`} className="marquee-item">
                <img src={item.image} alt="" />
                {item.name}
                <span className="marquee-star">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ── Open Plate Showcase (No Card Boxes) ────────────────── */}
        <section id="au-menu" className="landing-dishes-section">
          <img
            src={stickerSalad}
            alt=""
            className="section-deco-sticker section-deco-sticker--left"
            aria-hidden="true"
          />
          <img
            src={stickerTajine}
            alt=""
            className="section-deco-sticker section-deco-sticker--right"
            aria-hidden="true"
          />

          <div className="landing-section-head" data-reveal>
            <h2>Dans nos assiettes</h2>
            <p>Des plats familiaux équilibrés, prêts à être planifiés.</p>
          </div>

          <div
            className="dish-filter-tabs"
            role="tablist"
            aria-label="Filtrer par catégorie"
            data-reveal
            style={{ '--d': '120ms' }}
          >
            {DISH_CATEGORIES.map((cat) => (
              <button
                key={cat}
                ref={(el) => {
                  tabRefs.current[cat] = el;
                }}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`dish-tab-btn${activeCategory === cat ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
            <span
              className="dish-tab-indicator"
              style={{ transform: `translateX(${tabIndicator.left}px)`, width: tabIndicator.width }}
            />
          </div>

          <div key={activeCategory} className="dish-showcase-grid" data-reveal style={{ '--d': '200ms' }}>
            {visibleDishes.map((dish, idx) => (
              <article
                key={dish.id}
                className="dish-plate-item"
                style={{ '--i': idx }}
              >
                <div className="dish-plate-img-wrap">
                  <img src={dish.image} alt={dish.name} />
                </div>
                <h3>{dish.name}</h3>
                <p>{dish.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── Open Split: Big Plate Left + Sample Week & Benefits Right ── */}
        <section id="semaine-type" className="landing-split-section">
          <div className="landing-split-visual" aria-hidden="true" data-reveal>
            <div className="split-plate-aura" />
            <img src={rechtaImg} alt="" className="split-plate-img" />
          </div>

          <div className="landing-split-content">
            <div data-reveal>
              <span className="landing-eyebrow">Semaine type</span>
              <h2>Une organisation claire, sans prise de tête</h2>
            </div>

            <ul
              className="editorial-week-list"
              aria-label="Aperçu d'une semaine type"
              data-reveal-group
            >
              {SAMPLE_WEEK.map((row, idx) => (
                <li key={row.day} className="editorial-week-row" style={{ '--i': idx }}>
                  <span className="editorial-day">{row.day}</span>
                  <span className="editorial-meals">
                    {row.lunch} · <em>{row.dinner}</em>
                  </span>
                </li>
              ))}
            </ul>

            <div id="avantages" className="editorial-features-grid" data-reveal-group>
              {FEATURES.map((feat, idx) => {
                const IconCmp = feat.icon;
                return (
                  <div key={feat.title} className="editorial-feature-item" style={{ '--i': idx }}>
                    <span className="editorial-feature-icon" aria-hidden="true">
                      <IconCmp size={17} />
                    </span>
                    <div>
                      <h3>{feat.title}</h3>
                      <p>{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Single Dark Editorial Banner (Video 2 Style) ───────── */}
        <section className="landing-cta-banner" data-reveal>
          <div className="cta-banner-glow" aria-hidden="true" />
          <div className="cta-banner-plate-wrap" aria-hidden="true">
            <img src={makroudImg} alt="" className="cta-banner-plate" />
          </div>

          <div className="cta-banner-copy">
            <span className="cta-banner-kicker">Menu familial</span>
            <h2>Prêt à organiser votre semaine ?</h2>
            <p>
              Créez votre compte ou consultez l&apos;exemple de menu partagé en lecture seule.
            </p>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="landing-cta-main"
                onClick={() => navigate('/login?mode=register')}
              >
                <span>S&apos;inscrire</span>
                <ArrowUpRightIcon size={16} />
              </button>
              <button
                type="button"
                className="cta-banner-ghost"
                onClick={() => navigate('/share')}
              >
                <ShareIcon size={15} />
                <span>Menu partagé</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ── Minimal Footer ──────────────────────────────────────── */}
      <footer className="landing-footer">
        <div className="landing-footer-brand">
          <RepitoLogo variant="orange" size={28} />
          <span>Repito · Planificateur de repas familiaux</span>
        </div>
        <div className="landing-footer-links">
          <button type="button" onClick={() => navigate('/login')}>
            Se connecter
          </button>
          <button type="button" onClick={() => navigate('/login?mode=register')}>
            S&apos;inscrire
          </button>
          <button type="button" onClick={() => navigate('/share')}>
            Menu partagé
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
