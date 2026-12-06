import { onMounted, onUnmounted } from 'vue'

export function useIntersectionObserver(target, onIntersect, options = {}) {
  let observer

  onMounted(() => {
    const element = target.value
    if (!element) {
      return
    }

    if (typeof IntersectionObserver === 'undefined') {
      onIntersect()
      return
    }

    observer = new IntersectionObserver((entries) => {
      const visibleEntry = entries.find((entry) => entry.isIntersecting)
      if (!visibleEntry) {
        return
      }

      onIntersect(visibleEntry)
      observer.unobserve(visibleEntry.target)
    }, options)

    observer.observe(element)
  })

  onUnmounted(() => {
    observer?.disconnect()
  })
}
