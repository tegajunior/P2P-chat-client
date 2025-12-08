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

    <!-- Input field with password toggle -->
    <div class="relative">
      <input
        :id="id"
        :type="isPasswordVisible ? 'text' : type"
        :placeholder="placeholder"
        :value="value"
        :required="required"
        :aria-invalid="!!error"
        @input="onInput"
        class="w-full border rounded px-3 py-2 focus:outline-none focus:ring transition"
        :class="{
          'border-gray-300 focus:ring-blue-400': !error,
          'border-red-500 focus:ring-red-400': error,
          'pr-10': type === 'password',
        }"
      />

      <!-- Password visibility toggle button -->
      <button
        v-if="type === 'password'"
        type="button"
        @click="togglePasswordVisibility"
        class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800 focus:outline-none"
        :aria-label="isPasswordVisible ? 'Hide password' : 'Show password'"
      >
        <svg
          v-if="isPasswordVisible"
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          ></path>
        </svg>
        <svg
          v-else
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          ></path>
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          ></path>
        </svg>
      </button>
    </div>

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
    data() {
      return {
        isPasswordVisible: false,
      }
    },
    methods: {
      onInput(event: Event) {
        const target = event.target as HTMLInputElement | null
        if (target) {
          this.$emit('input', target.value)
        }
      },
      togglePasswordVisibility() {
        this.isPasswordVisible = !this.isPasswordVisible
      },
    },
  })
</script>
