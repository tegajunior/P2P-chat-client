<template>
  <div :class="['flex', isOwn ? 'justify-end' : 'justify-start']">
    <div
      :class="[
        'max-w-[70%] md:max-w-xs px-4 py-3 rounded-lg shadow text-sm relative',
        isOwn
          ? 'bg-[#DEE9FF] text-gray-800 rounded-br-none'
          : 'bg-white text-gray-800 rounded-bl-none',
      ]"
    >
      <!-- Message text -->
      <p class="break-words whitespace-pre-wrap">{{ message }}</p>

      <!-- Timestamp + status -->
      <div class="flex items-center justify-end space-x-1 mt-1">
        <span class="text-[10px] text-gray-400">{{ time }}</span>

        <!-- ✅ delivery status ticks (only for own messages) -->
        <template v-if="isOwn">
          <span
            v-if="status === 'pending'"
            class="text-[10px] text-gray-400 italic"
            >...</span
          >
          <span
            v-else-if="status === 'sent'"
            class="text-[10px] text-gray-400"
            >✓</span
          >
          <span
            v-else-if="status === 'delivered'"
            class="text-[10px] text-blue-500"
            >✓✓</span
          >
        </template>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'

  export default Vue.extend({
    props: {
      message: { type: String, required: true },
      isOwn: { type: Boolean, default: false },
      time: { type: String, default: '' },

      // 👇 new props for extended functionality
      status: {
        type: String as () => 'pending' | 'sent' | 'delivered',
        default: 'sent',
      },
      id: { type: String, default: '' },
    },
  })
</script>
