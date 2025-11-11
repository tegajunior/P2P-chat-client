<template>
  <div class="relative">
    <span
      class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
    >
      <!-- Search icon -->
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
        />
      </svg>
    </span>

    <input
      type="text"
      :placeholder="placeholder"
      v-model="value"
      class="w-full bg-gray-100 text-gray-700 placeholder-gray-400 rounded-[22px] pl-9 pr-4 py-2 border-none outline-none focus:ring-0"
    />
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'

  export default Vue.extend({
    props: {
      placeholder: {
        type: String,
        default: 'Search',
      },
      value: {
        type: String,
        default: '',
      },
    },
    watch: {
      value(val) {
        this.$emit('input', val)
      },
    },
  })
</script>
