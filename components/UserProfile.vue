<template>
  <div class="h-full text-center relative p-4">
    <!-- Close button -->
    <button
      class="absolute top-6 left-6 text-gray-500 hover:text-gray-700"
      @click="$emit('close')"
    >
      ✕
    </button>

    <!-- Profile area -->
    <div class="mx-auto w-[135px] h-[135px] mt-6">
      <template v-if="user">
        <img
          v-if="user.avatar"
          :src="user.avatar"
          alt="avatar"
          class="w-[135px] h-[135px] rounded-full object-cover"
        />

        <img
          v-else-if="fallbackImage"
          :src="fallbackImage"
          alt="avatar"
          class="w-[135px] h-[135px] rounded-full object-cover"
        />

        <div
          v-else
          class="w-[135px] h-[135px] rounded-full bg-[#6E80A4] flex items-center justify-center text-white text-3xl font-semibold mx-auto"
        >
          {{ initials }}
        </div>
      </template>

      <template v-else>
        <div
          class="w-[135px] h-[135px] rounded-md bg-gray-100 flex items-center justify-center text-gray-500 mx-auto"
        >
          <svg
            class="w-10 h-10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M7 8h10M7 12h8m-8 4h6"
            ></path>
          </svg>
        </div>
      </template>
    </div>

    <!-- User info / Placeholder text -->
    <div class="mt-4">
      <template v-if="user">
        <div
          v-if="isOwn"
          class="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full mb-2"
        >
          You
        </div>
        <h2 class="text-md font-semibold text-gray-800">
          {{ `${user.firstName} ${user.lastName}` }}
        </h2>
        <p class="text-xs text-gray-500 mt-1">
          {{ user.phoneNumber || 'Phone not available' }}
        </p>
        <p class="text-xs text-gray-500">{{ user.email }}</p>
      </template>

      <template v-else>
        <h2 class="text-md font-semibold text-gray-800">
          Selected user profile will appear here
        </h2>
        <p class="text-xs text-gray-500 mt-1 mb-4">
          Search or select a user to view their profile details.
        </p>
        <BaseButton
          @click="viewMyProfile"
          variant="primary"
          size="sm"
        >
          View my profile
        </BaseButton>
      </template>
    </div>

    <hr class="w-full my-6 border-gray-300" />

    <!-- Logout button (only when viewing own profile) -->
    <div v-if="isOwn">
      <BaseButton
        @click="logout"
        variant="danger"
        size="md"
      >
        Logout
      </BaseButton>
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import BaseButton from './UI/BaseButton.vue'
  import { ChatUser } from '../types/user-related'

  export default Vue.extend({
    components: { BaseButton },
    props: {
      userProp: { type: Object as () => ChatUser | null, default: null },
    },
    data() {
      return {
        user: (this.userProp as ChatUser) || null,
      }
    },
    watch: {
      userProp(newVal: ChatUser | null) {
        ;(this as any).user = newVal
      },
    },
    computed: {
      initials(): string {
        const f = (this as any).user?.firstName || ''
        const l = (this as any).user?.lastName || ''
        return `${(f.charAt(0) || '').toUpperCase()}${(
          l.charAt(0) || ''
        ).toUpperCase()}`
      },
      fallbackImage(): string | null {
        try {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          return require('../assets/images/userProfile.png')
        } catch (e) {
          return null
        }
      },
      isOwn(): boolean {
        try {
          const saved = localStorage.getItem('user')
          if (!saved) return false
          const me = JSON.parse(saved)
          return (
            !!(this as any).user && me?._id && (this as any).user._id === me._id
          )
        } catch (e) {
          return false
        }
      },
    },
    methods: {
      logout() {
        this.$emit('logout')
      },
      viewMyProfile() {
        try {
          const saved = localStorage.getItem('user')
          if (saved) {
            const me = JSON.parse(saved)
            ;(this as any).user = me
          }
        } catch (e) {
          console.error('Failed to load profile:', e)
        }
      },
    },
  })
</script>
