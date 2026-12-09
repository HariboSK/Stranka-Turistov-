<script setup>
import BaseCard from '../components/common/BaseCard.vue'
</script>

<template>
  <main class="page">
    <img src="/IMG/maskot/MaskotErrorPagepng.png" alt="" class="error-maskot" aria-hidden="true" />
    <BaseCard
      badge="CHYBA / 500"
      title="Chodník je dočasne zatvorený."
      description="Na serveri nastala chyba. Skús to prosím neskôr."
    >
      <template #actions>
        <RouterLink class="btn" to="/">Späť na úvod</RouterLink>
        <RouterLink class="btn ghost" to="/kontakt">Kontaktujte nás</RouterLink>
      </template>
    </BaseCard>
  </main>
</template>
<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/error.css"></style>
