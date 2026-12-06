<script setup>
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
</script>

<template>
    <div class="user-dashboard-content">
        <header class="user-dashboard-header">
          <p class="section-label">OSOBNÝ PRIESTOR</p>
          <h1>Moje <em>konto.</em></h1>
        </header>

        <section id="account" class="account-panel" aria-labelledby="account-title">
          <div class="panel-heading">
            <span aria-hidden="true">01</span>
            <h2 id="account-title">Moje údaje</h2>
          </div>

          <dl class="account-details">
            <div class="account-detail">
              <dt>Email</dt>
              <dd>{{ authStore.user?.email || 'Email nie je dostupný' }}</dd>
            </div>
          </dl>
        </section>
    </div>
</template>