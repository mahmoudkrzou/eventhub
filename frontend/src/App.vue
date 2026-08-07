<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <RouterLink class="brand" :to="{ name: 'events' }"> EventHub </RouterLink>

      <nav aria-label="Main navigation">
        <RouterLink :to="{ name: 'events' }">Events</RouterLink>
        <RouterLink :to="{ name: 'create-event' }"> Create event </RouterLink>
      </nav>
    </header>

    <main class="page-container">
      <RouterView />
    </main>
  </div>
</template>
