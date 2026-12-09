<script setup>
import BaseCard from '../components/common/BaseCard.vue'
</script>

<template>
  <main class="page">
    <img src="/IMG/maskot/MaskotErrorPagepng.png" alt="" class="error-maskot" aria-hidden="true" />
    <BaseCard
      badge="CHYBA / 400"
      title="Táto požiadavka nesedí."
      description="Údaje sa nepodarilo spracovať. Skontroluj ich a skús to znova."
    >
      <template #actions>
        <RouterLink class="btn" to="/">Späť na úvod</RouterLink>
        <RouterLink class="btn ghost" to="/kontakt">Kontaktuj nás</RouterLink>
      </template>
    </BaseCard>
  </main>
</template>
<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/error.css"></style>
