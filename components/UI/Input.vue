<template>
  <div class="mb-4">
    <!-- Optional label -->
    <label
      v-if="label"
      :for="id"
      class="block text-sm font-medium text-gray-700 mb-1"
    >
      {{ label }}
    </label>

    <!-- Input field -->
    <input
      :id="id"
      :type="type"
      :placeholder="placeholder"
      :value="value"
      :required="required"
      :aria-invalid="!!error"
      @input="onInput"
      class="w-full border rounded px-3 py-2 focus:outline-none focus:ring transition"
      :class="{
        'border-gray-300 focus:ring-blue-400': !error,
        'border-red-500 focus:ring-red-400': error,
      }"
    />

    <!-- Error message -->
    <p
      v-if="error"
      class="text-sm text-red-600 mt-1"
    >
      {{ error }}
    </p>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'

  export default Vue.extend({
    name: 'BaseInput',
    props: {
      value: {
        type: String,
        default: '',
      },
      type: {
        type: String,
        default: 'text',
      },
      placeholder: {
        type: String,
        default: '',
      },
      label: {
        type: String,
        default: '',
      },
      required: {
        type: Boolean,
        default: false,
      },
      error: {
        type: String,
        default: '',
      },
      id: {
        type: String,
        default() {
          // Generate a unique ID per instance (for label association)
          return `input-${Math.random().toString(36).substr(2, 9)}`
        },
      },
    },
    methods: {
      onInput(event: Event) {
        const target = event.target as HTMLInputElement | null
        if (target) {
          this.$emit('input', target.value)
        }
      },
    },
  })
</script>
