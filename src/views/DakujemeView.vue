<script setup>
import Navbar from '../components/layout/Navbar.vue'
import FooterSection from '../components/layout/FooterSection.vue'
</script>

<template>
  <div class="thanks-page">
    <Navbar />
    <main class="thanks-wrapper">
      <img src="/IMG/maskot/thanksMaskot.png" alt="" class="thanks-maskot" aria-hidden="true" />
      <section class="thanks-card">
        <p class="section-label">SPRÁVA ODOSLANÁ</p>
        <h1>Ďakujeme za vašu správu.</h1>
        <p>Vašu správu sme úspešne prijali. Ozveme sa vám čoskoro buď e-mailom, alebo telefonicky.</p>
        <div class="thanks-actions">
          <RouterLink to="/" class="btn-home">Domov</RouterLink>
          <RouterLink to="/kontakt" class="btn-contact">Kontakt</RouterLink>
        </div>
      </section>
    </main>
  </div>
</template>

<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/thanks.css"></style>
