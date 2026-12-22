<script setup>
import Navbar from '../components/layout/Navbar.vue'
import FooterSection from '../components/layout/FooterSection.vue'

const stats = [
  { value: '15', label: 'Zdolaných štítov' },
  { value: '20', label: 'Odznakov' },
  { value: '5', label: 'Pohárov' },
]
</script>

<template>
  <div class="onas-page">
    <Navbar />

    <main class="onas-main">
      <section class="hero-section onas-hero" aria-labelledby="onas-hero-title">
        <div class="onas-hero-content">
          <div class="onas-hero-copy">
            <p class="section-label">01 / NÁŠ PRÍBEH</p>
            <h1 id="onas-hero-title">Ľudia,<br /><em>ktorí vyrážajú.</em></h1>
            <p class="hero-intro">
              Nie sme len klub. Sme partia, ktorá si vyberá cestu vonku pred cestou na obrazovke.
            </p>
            <span class="hero-meta">KOSTRÍN · OD 1998</span>
          </div>

          <div class="onas-hero-image">
            <img
              src="/IMG/OptimalizovaneFotografie/Fotka9.webp"
              alt="Turistický chodník v pohorí Tribeč"
              decoding="async"
              fetchpriority="high"
            />
            <span class="image-index" aria-hidden="true">01</span>
          </div>
        </div>
      </section>

      <section class="pod-hero-container" aria-label="O poslaní klubu">
        <p>
          Objavte krásu slovenských hôr, lesov a dolín spolu s nami. Náš klub spája ľudí, ktorí
          milujú prírodu, pohyb a priateľskú atmosféru.
        </p>
        <p>
          Organizujeme túry, výlety a akcie pre všetky vekové kategórie – od nenáročných prechádzok
          až po dobrodružné horské výstupy.
        </p>
      </section>

      <section class="about-section" id="o-nas" aria-labelledby="onas-about-title">
        <div class="section-content">
          <div class="about-image-wrapper">
            <img
              src="/IMG/OptimalizovaneFotografie/Fotka10.webp"
              alt="Strážovský vrch"
              class="about-image"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div class="about-details">
            <p class="section-label">02 / NÁŠ KLUB</p>
            <h2 id="onas-about-title" class="section-title">Spolu<br /><em>vonku.</em></h2>
            <div class="text-box">
              <p class="text">
                Slovensko je krajinou hôr, lesov a dolín, ktorá každoročne láka tisíce turistov.
                Klub slovenských turistov Kostrín je súčasťou tejto tradície – spájame ľudí, ktorí
                milujú prírodu, pohyb a priateľskú atmosféru. Organizujeme túry a akcie pre všetky
                vekové kategórie, aby sme ukázali krásu Slovenska doma aj zahraničným návštevníkom.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="stats-section" aria-labelledby="onas-stats-title">
        <p class="section-label">NAŠE VÝSLEDKY</p>
        <h2 id="onas-stats-title" class="stats-title">Čo sme spolu<br />prešli.</h2>
        <div class="stats-container">
          <div v-for="stat in stats" :key="stat.label" class="stat-card">
            <strong class="stat-number">{{ stat.value }}</strong>
            <p class="stat-label">{{ stat.label }}</p>
          </div>
        </div>
      </section>
    </main>

    <FooterSection />
  </div>
</template>

<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/onas.css"></style>
<style scoped>
.onas-page {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  overflow-x: clip;
}

.onas-main {
  flex: 1;
}

/* Aby pravidlá cez scoped CSS spoľahlivo prešli do potomka Navbar.vue */
.onas-page :deep(.header-ostatne:not(.header-home) .title-name h1),
.onas-page :deep(.header-ostatne:not(.header-home) .nav-link),
.onas-page :deep(.header-ostatne:not(.header-home) .menu-button button) {
  color: var(--ink) !important;
}

.onas-page :deep(.header-ostatne:not(.header-home) .nav-link:hover) {
  color: var(--sun) !important;
}
</style>
