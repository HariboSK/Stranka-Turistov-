<script setup>
import { ref } from 'vue'
import { useIntersectionObserver } from '../../composables/useIntersectionObserver'

const sectionElement = ref(null)
const isVisible = ref(false)

useIntersectionObserver(
  sectionElement,
  () => {
    isVisible.value = true
  },
  { rootMargin: '0px 0px 180px' },
)
</script>

<template>
  <section
    id="kontakt"
    ref="sectionElement"
    class="contact section-pad deferred-section"
    :class="{ 'is-visible': isVisible }"
  >
    <div class="section-label">05 / SPOJME SA</div>
    <h2>Uvidíme sa<br /><em>na chodníku.</em></h2>
    <p>
      Napíš nám, príď na akciu alebo nás len sleduj. Každý výlet začína jedným rozhodnutím vyraziť.
    </p>
    <RouterLink class="button button-light" to="/kontakt">
      Kontaktuj nás <span>↗</span>
    </RouterLink>
  </section>
</template>
