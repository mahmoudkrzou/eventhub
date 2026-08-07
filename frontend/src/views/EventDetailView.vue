<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section>
    <h1>Event details</h1>
    <p>Event ID: {{ route.params.id }}</p>
  </section>
</template>
