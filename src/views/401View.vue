<script setup>
import BaseCard from '../components/common/BaseCard.vue'
</script>

<template>
  <main class="page">
    <img src="/IMG/maskot/MaskotErrorPagepng.png" alt="" class="error-maskot" aria-hidden="true" />
    <BaseCard
      badge="CHYBA / 401"
      title="Prístup je zamknutý."
      description="Na túto trasu potrebuješ prihlásenie."
    >
      <template #actions>
        <RouterLink class="btn" to="/admin">Prihlásiť sa</RouterLink>
        <RouterLink class="btn ghost" to="/">Späť na úvod</RouterLink>
      </template>
    </BaseCard>
  </main>
</template>
<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/error.css"></style>
