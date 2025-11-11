<template>
  <button
    :class="[
      'border rounded-md font-medium transition-all duration-300 ease-in-out focus:outline-none',
      'hover:shadow-sm active:scale-[0.98]',
      sizeClasses,
      variantClasses,
    ]"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<script lang="ts">
  import Vue from 'vue'

  export default Vue.extend({
    props: {
      variant: {
        type: String,
        default: 'primary', // e.g. primary | danger | neutral
      },
      size: {
        type: String,
        default: 'md', // sm | md | lg
      },
    },
    computed: {
      variantClasses(): string {
        switch (this.variant) {
          case 'danger':
            return 'border-red-500 text-red-500 hover:bg-red-50'
          case 'neutral':
            return 'border-gray-400 text-gray-600 hover:bg-gray-50'
          default:
            return 'border-blue-500 text-blue-500 hover:bg-blue-50'
        }
      },
      sizeClasses(): string {
        switch (this.size) {
          case 'sm':
            return 'text-xs px-3 py-1.5'
          case 'lg':
            return 'text-base px-5 py-2.5'
          default:
            return 'text-sm px-4 py-2'
        }
      },
    },
  })
</script>
