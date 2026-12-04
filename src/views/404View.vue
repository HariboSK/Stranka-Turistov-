<template>
  <main class="page">
    <img src="/IMG/maskot/MaskotErrorPagepng.png" alt="" class="error-maskot" aria-hidden="true" />
    <section class="card">
      <div class="badge">CHYBA / 404</div>
      <h1>Táto trasa neexistuje.</h1>
      <p class="lead">Odkaz je nesprávny alebo bola stránka presunutá. Vráť sa na chodník a skús to znova.</p>
      <div class="actions">
        <RouterLink class="btn" to="/">Späť na úvod</RouterLink>
        <RouterLink class="btn ghost" to="/nahlasenie">Nahlásiť problém</RouterLink>
      </div>
    </section>
  </main>
</template>
<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/error.css"></style>
