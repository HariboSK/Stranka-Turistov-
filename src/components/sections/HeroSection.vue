<script setup>
import Navbar from '../layout/Navbar.vue'
</script>

<template>
  <section id="domov" class="hero">
    <Navbar />
    <a class="hero-news" href="#akcie">
      <svg class="hero-news-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 10v4h4l10 5V5L7 10H3Z" />
        <path d="m7 14 2 6h4l-2.5-4.8M20 9a4 4 0 0 1 0 6" />
      </svg>
      <span class="hero-news-label">Novinka</span>
      <span class="hero-news-text">V sekcii Akcie: pridaná nová akcia</span>
      <span class="hero-news-arrow" aria-hidden="true">↘</span>
    </a>
    <svg class="hero-contours" viewBox="0 0 520 760" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="1.1">
        <path d="M540-40C450 0 425 55 465 100s75 80 38 125-108 63-89 116 113 69 102 126-104 79-83 131 113 77 94 132-84 74-73 125" />
        <path d="M540-20C470 15 448 62 481 102s63 76 27 116-98 59-80 108 103 64 92 116-95 73-76 121 103 73 84 124-78 70-67 118" />
        <path d="M540 0C490 28 470 68 497 104s52 70 17 106-88 54-71 100 93 59 82 106-86 67-69 111 92 68 74 115-72 66-60 109" />
        <path d="M540 24C508 46 492 76 512 108s41 64 7 96-77 49-62 91 82 53 72 96-77 61-61 101 81 62 64 104-64 61-52 99" />
        <path d="M540 50C526 66 513 86 527 112s30 55-2 83-65 43-52 81 71 47 62 86-68 56-53 91 71 55 55 92-56 55-44 88" />
        <path d="M540 80C540 91 533 101 542 119s18 45-12 69-54 37-42 71 59 42 51 77-59 49-45 80 59 49 44 81-47 49-35 77" />
        <path d="M540 112C553 117 552 120 558 132s7 34-21 54-43 30-32 61 47 36 40 66-48 42-35 68 47 43 33 70-38 42-26 65" />
      </g>
    </svg>
    <svg class="hero-contours-left" viewBox="0 0 520 230" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="1.1">
        <path d="M-30-20C15 15 23 48 69 77s89 39 166 32" />
        <path d="M-48-20C0 24 11 63 55 94s91 43 175 39" />
        <path d="M-66-20C-15 33 0 78 42 110s92 48 183 48" />
        <path d="M-84-20C-30 42-12 92 28 126s91 54 189 58" />
        <path d="M-102-20C-45 52-24 106 14 142s91 60 193 68" />
        <path d="M-120-20C-60 62-37 120 0 158s90 67 196 78" />
        <path d="M-138-20C-75 72-49 134-14 174s88 72 196 88" />
      </g>
    </svg>
    <div class="hero-content">
      <p class="eyebrow">KLUB SLOVENSKÝCH TURISTOV</p>
      <h1>S nami<br /><span class="hero-highlight">sú zážitky</span></h1>
      <p class="hero-lead">
        Objavujeme slovenské hory, lesy a doliny. Spolu, vlastným tempom a s výhľadom, na ktorý sa
        nezabúda. Robíme akcie, zážitky a výlety pre všetkých, ktorí milujú prírodu a pohyb. Pridajte sa k nám a zažite dobrodružstvo, ktoré vás obohatí.
      </p>
      <div class="hero-actions">
        <a class="button button-light" href="#akcie">
          Pozrieť najbližšie akcie <span aria-hidden="true">↓</span>
        </a>
        <RouterLink class="hero-secondary" to="/onas">
          <span class="hero-secondary-icon" aria-hidden="true">▶</span>
          O našom klube
        </RouterLink>
      </div>
    </div>
    <div class="hero-stamp">
      <svg viewBox="0 0 48 32" aria-hidden="true">
        <path d="m3 27 12-15 7 9 7-14 16 20H3Z" />
        <path d="m18 18 4 5 7-14 5 7" />
      </svg>
      <span>EST.</span>
      <strong>1998</strong>
      <span>KOSTRÍN</span>
    </div>
  </section>
</template>
