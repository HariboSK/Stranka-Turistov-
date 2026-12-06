<script setup>
import { defineAsyncComponent, ref } from 'vue'
import ContactCtaSection from '../components/sections/ContactCtaSection.vue'
import EventList from '../components/events/EventList.vue'
import GallerySection from '../components/sections/GallerySection.vue'
import HeroSection from '../components/sections/HeroSection.vue'
import ObsahSection from '../components/sections/ObsahSection.vue'
import TrasaSection from '../components/sections/TrasaSection.vue'
import { useIntersectionObserver } from '../composables/useIntersectionObserver'

const FooterSection = defineAsyncComponent(() => import('../components/layout/FooterSection.vue'))

const sections = [
  { id: 'o-nas', component: ObsahSection, props: {} },
  { id: 'akcie', component: EventList, props: {} },
  { id: 'galeria', component: GallerySection, props: {} },
  { id: 'trasy', component: TrasaSection, props: {} },
  { id: 'kontakt', component: ContactCtaSection, props: {} },
]

const footerPlaceholder = ref(null)
const footerVisible = ref(false)

useIntersectionObserver(
  footerPlaceholder,
  () => {
    footerVisible.value = true
  },
  { rootMargin: '0px 0px 180px' },
)
</script>

<template>
  <main>
    <HeroSection />

    <component
      :is="section.component"
      v-for="section in sections"
      :key="section.id"
      v-bind="section.props"
    />
  </main>

  <div ref="footerPlaceholder" class="deferred-placeholder footer-placeholder">
    <FooterSection v-if="footerVisible" />
  </div>
</template>
