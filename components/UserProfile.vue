<template>
  <div class="h-full text-center relative p-4">
    <!-- Close button -->
    <button
      class="absolute top-6 left-6 text-gray-500 hover:text-gray-700"
      @click="$emit('close')"
    >
      ✕
    </button>

    <!-- Profile picture -->
    <div class="mx-auto w-[135px] h-[135px] mt-6">
      <img
        :src="user?.avatar || '../assets/images/userProfile.png'"
        alt="avatar"
        class="w-[135px] h-[135px] rounded-full object-cover"
      />
    </div>

    <!-- User info -->
    <h2 class="text-md font-semibold text-gray-800 mt-4">
      {{ `${user?.firstName} ${user?.lastName}` }}
    </h2>
    <p class="text-xs text-gray-500 mt-1">{{ user?.phoneNumber }}</p>
    <p class="text-xs text-gray-500">{{ user?.email }}</p>

    <hr class="w-full my-6 border-gray-300" />

    <!-- Logout button -->
    <BaseButton
      @click="logout"
      variant="danger"
      size="md"
    >
      Logout
    </BaseButton>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import BaseButton from './UI/BaseButton.vue'
  import { ChatUser } from '../types/user-related'
  export default Vue.extend({
    components: { BaseButton },
    data() {
      return {
        user: {} as ChatUser,
      }
    },
    mounted() {
      const userData = localStorage.getItem('user')
      if (userData) {
        this.user = JSON.parse(userData)
      }
    },
    methods: {
      logout() {
        this.$emit('logout')
      },
    },
  })
</script>
