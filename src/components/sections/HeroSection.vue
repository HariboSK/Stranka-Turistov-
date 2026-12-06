<script setup>
import Navbar from '../layout/Navbar.vue'
</script>

<template>
  <section id="domov" class="hero">
    <Navbar />
    <a class="hero-news" href="#akcie">
      <span class="hero-news-label">Novinka</span>
      <span class="hero-news-text">V sekcii Akcie: pridaná nová akcia</span>
      <span class="hero-news-arrow" aria-hidden="true">↘</span>
    </a>
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <p class="eyebrow">KLUB SLOVENSKÝCH TURISTOV</p>
      <h1>Vonku je<br /><em>to najlepšie.</em></h1>
      <p class="hero-lead">
        Objavujeme slovenské hory, lesy a doliny. Spolu, vlastným tempom a s výhľadom, na ktorý sa
        nezabúda.
      </p>
      <a class="button button-light" href="#akcie"> Pozrieť najbližšie akcie <span>↓</span> </a>
    </div>
    <div class="hero-stamp">EST.<br /><strong>1998</strong><br />KOSTRÍN</div>
  </section>
</template>
