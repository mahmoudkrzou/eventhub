<script setup>
defineProps({
  users: {
    type: Array,
    required: true,
  },
  selectedUserId: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['update:selectedUserId'])
</script>

<template>
  <label class="user-selector">
    <span>Logged in as</span>

    <select
      :value="selectedUserId"
      :disabled="loading || users.length === 0"
      @change="$emit('update:selectedUserId', $event.target.value)"
    >
      <option value="" disabled>
        {{ loading ? 'Loading users…' : 'Select a user' }}
      </option>

      <option v-for="user in users" :key="user._id" :value="user._id">
        {{ user.name }}
      </option>
    </select>
  </label>
</template>

<style scoped>
.user-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.user-selector span {
  font-size: 0.875rem;
  font-weight: 600;
}

.user-selector select {
  min-width: 10rem;
  padding: 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: white;
}
</style>
