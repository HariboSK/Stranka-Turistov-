<script setup>
import BaseCard from '../components/common/BaseCard.vue'
</script>

<template>
  <main class="page">
    <img src="/IMG/maskot/MaskotErrorPagepng.png" alt="" class="error-maskot" aria-hidden="true" />
    <BaseCard
      badge="CHYBA / 404"
      title="Táto trasa neexistuje."
      description="Odkaz je nesprávny alebo bola stránka presunutá. Vráť sa na chodník a skús to znova."
    >
      <template #actions>
        <RouterLink class="btn" to="/">Späť na úvod</RouterLink>
        <RouterLink class="btn ghost" to="/nahlasenie">Nahlásiť problém</RouterLink>
      </template>
    </BaseCard>
  </main>
</template>
<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/error.css"></style>
