<template>
  <div class="flex flex-col h-full overflow-hidden">
    <!-- Profile modal -->
    <div
      v-if="showProfile"
      class="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center"
    >
      <div class="bg-white rounded-md w-96 shadow-lg">
        <UserProfile
          :userProp="currentUserProfile || activeUser"
          @close="showProfile = false"
          @logout="logoutFromProfile"
        />
      </div>
    </div>
    <!-- Header -->
    <div class="flex items-center">
      <button
        v-if="activeUser"
        @click="$emit('back')"
        class="md:hidden p-1 mr-2 text-gray-600 hover:text-gray-800"
      >
        <svg
          class="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          ></path>
        </svg>
      </button>

      <!-- Mobile: User info header (no menu button) -->
      <div
        class="flex md:hidden items-center p-3 border-gray-200 justify-between w-full"
      >
        <div class="flex items-center">
          <img
            v-if="activeUser?.avatar"
            :src="activeUser?.avatar"
            class="w-10 h-10 rounded-full mr-3 object-cover"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-[#6E80A4] flex items-center justify-center text-white font-medium mr-3"
          >
            {{ activeUser?.firstName.charAt(0).toUpperCase()
            }}{{ activeUser?.lastName.charAt(0).toUpperCase() }}
          </div>
          <h2
            class="font-semibold text-gray-800 truncate max-w-[140px] text-sm"
          >
            {{ `${activeUser?.firstName} ${activeUser?.lastName}` }}
          </h2>
        </div>
      </div>

      <!-- Desktop Header -->
      <div
        class="hidden md:flex items-center p-4 pt-6 border-gray-200 justify-between w-full"
      >
        <!-- Selected user info or placeholder -->
        <div
          v-if="activeUser"
          class="flex items-center cursor-pointer hover:opacity-80 transition"
          @click="openSelectedUserProfile"
        >
          <img
            v-if="activeUser.avatar"
            :src="activeUser.avatar"
            class="w-10 h-10 rounded-full mr-3 object-cover"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-[#6E80A4] flex items-center justify-center text-white font-medium mr-3"
          >
            {{ activeUser.firstName.charAt(0).toUpperCase()
            }}{{ activeUser.lastName.charAt(0).toUpperCase() }}
          </div>
          <h2 class="font-semibold text-gray-800 truncate">
            {{ `${activeUser.firstName} ${activeUser.lastName}` }}
          </h2>
        </div>

        <div
          v-else
          class="text-gray-400 text-sm"
        >
          Selected user will appear here
        </div>

        <!-- Action buttons on Desktop -->
        <div class="flex gap-2 ml-4">
          <BaseButton
            variant="primary"
            size="sm"
            @click="viewMyProfile"
            class="text-xs"
          >
            View my profile
          </BaseButton>

          <BaseButton
            variant="danger"
            size="sm"
            @click="logout"
            class="text-xs"
          >
            Logout
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Placeholder when no active chat -->
    <div
      v-if="!activeUser"
      class="flex items-center justify-center h-full text-gray-400"
    >
      Select a chat to start messaging
    </div>

    <!-- Chat window -->
    <div
      v-else
      class="flex flex-col flex-1 bg-[#F6F6F6] overflow-hidden relative"
    >
      <!-- Messages -->
      <div
        ref="messageContainer"
        class="flex-1 overflow-y-auto px-4 pt-4 bg-gray-50 space-y-3"
        style="padding-bottom: calc(5.5rem + env(safe-area-inset-bottom))"
      >
        <MessageBubble
          v-for="(m, i) in sortedThread"
          :key="m.clientId || i"
          :message="m.text"
          :isOwn="m.from === currentUser?._id"
          :time="formatTime(m.ts)"
          :delivered="m.delivered"
        />
      </div>

      <!-- Input (fixed at bottom) -->
      <div
        class="fixed md:sticky bottom-0 left-0 right-0 bg-gray-50 px-3 pt-3 pb-4 border-t border-gray-200 md:border-t-0 w-full md:w-auto box-border"
        style="padding-bottom: calc(1rem + env(safe-area-inset-bottom))"
      >
        <div class="relative w-full md:max-w-4xl md:mx-auto">
          <input
            ref="messageInput"
            v-model="draft"
            type="text"
            aria-label="Message input"
            placeholder="Message"
            class="w-full rounded-[14px] py-3 pr-12 pl-4 border border-gray-200 outline-none focus:ring-2 focus:ring-blue-400 bg-white text-sm box-border text-base md:text-sm"
            style="font-size: 16px; -webkit-appearance: none; appearance: none"
            @keyup.enter="send"
          />
          <button
            @click="send"
            class="absolute right-3 top-1/2 -translate-y-1/2 bg-[#3758F9] p-2 rounded-full text-white shadow-lg touch-manipulation"
            aria-label="Send message"
          >
            <img
              src="../assets/images/sendIcon.png"
              alt="Send"
              class="w-5 h-5"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import Input from './UI/Input.vue'
  import MessageBubble from './MessageBubble.vue'
  import BaseButton from './UI/BaseButton.vue'
  import UserProfile from './UserProfile.vue'
  import { socket } from '../plugins/feathers'
  import { ChatUser } from '../types/user-related'

  type DM = {
    from: string
    to: string
    text: string
    ts: number
    clientId?: string
    delivered?: boolean
    fromUser?: any
  }

  export default Vue.extend({
    components: { Input, MessageBubble, BaseButton, UserProfile },
    props: {
      activeUser: { type: Object as () => ChatUser | null, default: null },
    },
    data() {
      return {
        currentUser: null as ChatUser | null,
        currentUserProfile: null as ChatUser | null,
        showProfile: false,
        draft: '',
        inbox: {} as Record<string, DM[]>, // peerId → messages
      }
    },
    computed: {
      thread(): DM[] {
        if (!this.activeUser) return []
        return this.inbox[String(this.activeUser._id)] || []
      },
      sortedThread(): DM[] {
        const t = this.thread || []
        // Oldest messages to newest messages
        return [...t].sort((a, b) => (a.ts || 0) - (b.ts || 0))
      },
    },
    async mounted() {
      const saved = localStorage.getItem('user')
      if (saved) this.currentUser = JSON.parse(saved)

      // Avoid duplicates
      socket.off('dm:ack', this.onAck as any)
      socket.off('dm:receive', this.chatOnReceive as any)

      socket.on('dm:ack', this.onAck as any)
      socket.on('dm:receive', this.chatOnReceive as any)
    },
    watch: {
      activeUser(newUser) {
        if (newUser) {
          // Scroll to bottom when user is selected
          this.$nextTick(() => {
            this.scrollToBottom(false)
            // Focus input on mobile when user is selected
            this.focusInput()
          })
        }
      },
    },
    beforeDestroy() {
      socket.off('dm:ack', this.onAck as any)
      socket.off('dm:receive', this.chatOnReceive as any)
    },
    methods: {
      logout() {
        this.$emit('logout')
      },
      openProfile() {
        this.showProfile = true
      },
      viewMyProfile() {
        // Show profile modal with current user's profile
        ;(this as any).currentUserProfile = this.currentUser
        this.showProfile = true
      },
      openSelectedUserProfile() {
        // Show profile modal with selected user's profile
        ;(this as any).currentUserProfile = null
        this.showProfile = true
      },
      logoutFromProfile() {
        // Close modal then emit logout so parent handles it
        this.showProfile = false
        this.$emit('logout')
      },
      ensurePeer(peerId: string): void {
        if (!this.inbox[peerId]) {
          this.$set(this.inbox, peerId, [] as DM[])
        }
      },
      formatTime(ts: number) {
        return new Date(ts).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      },

      // Parent (pages/dashboard) calls this whenever a dm arrives
      chatOnReceive(m: DM & { fromUser?: any }): void {
        const msg: DM = {
          from: String(m.from),
          to: String(m.to),
          text: String(m.text ?? ''),
          ts: m.ts ?? Date.now(),
          clientId:
            m.clientId ??
            `srv_${m.from}_${Date.now()}_${Math.random()
              .toString(36)
              .slice(2, 7)}`,
          delivered: m.delivered ?? false,
          fromUser: m.fromUser,
        }

        const me = this.currentUser?._id as string | undefined
        if (!me) return

        // If I sent it peer is 'to', else peer is 'from'
        const peerId = String(msg.from === me ? msg.to : msg.from)

        // Ensure reactive bucket exists, then push reactively
        this.ensurePeer(peerId)
        const next = (this.inbox[peerId] as DM[]).concat(msg)
        this.$set(this.inbox, peerId, next)

        // If this thread is open, autoscroll
        if (this.activeUser && String(this.activeUser._id) === peerId) {
          this.scrollToBottom()
        }

        // Tell the Sidebar to update preview/order
        this.$emit('preview', {
          to: peerId,
          text: msg.text,
          peerInfo: m.fromUser || undefined,
        })
      },

      // Ensure inbox[peerId] exists (reactive)

      scrollToBottom(smooth = true) {
        this.$nextTick(() => {
          const el = this.$refs.messageContainer as HTMLElement
          if (el) {
            el.scrollTo({
              top: el.scrollHeight,
              behavior: smooth ? 'smooth' : 'auto',
            })
          }
        })
      },

      focusInput() {
        const input = this.$refs.messageInput as HTMLInputElement
        if (input && window.innerWidth < 768) {
          // Only focus on mobile to avoid keyboard popup on desktop
          input.focus()
        }
      },

      onAck({ clientId }: { clientId?: string }) {
        if (!clientId || !this.activeUser) return
        const peerId = String(this.activeUser._id)
        const list = this.inbox[peerId] || []
        const idx = list.findIndex((x) => x.clientId === clientId)
        if (idx !== -1) {
          // Mark delivered
          const updated = [...list]
          updated[idx] = { ...updated[idx], delivered: true }
          this.$set(this.inbox, peerId, updated)
        }
      },

      async send() {
        const text = this.draft.trim()
        if (!text || !this.activeUser || !this.currentUser) return

        const to = String(this.activeUser._id)
        const from = String(this.currentUser._id)
        const ts = Date.now()
        const clientId = `c_${ts}_${Math.random().toString(36).slice(2, 7)}`

        // Optimistic append (reactive)
        this.ensurePeer(to)
        const optimistic = { from, to, text, ts, clientId } as DM
        const next = [...(this.inbox[to] || []), optimistic]
        this.$set(this.inbox, to, next)

        // Clear input + scroll + focus
        this.draft = ''
        this.scrollToBottom()
        this.$nextTick(() => {
          this.focusInput()
        })

        // Bump sidebar preview immediately on sender side
        this.$emit('preview', { to, text, peerInfo: this.currentUser })

        // emit to backend
        socket.emit('dm:send', {
          to,
          text,
          ts,
          clientId,
          fromUser: this.currentUser,
        })
      },
    },
  })
</script>

<style scoped>
  @media (max-width: 767px) {
    /* Prevent iOS zoom on input focus */
    input[type='text'],
    input[type='email'],
    input[type='password'],
    input[type='tel'],
    textarea {
      font-size: 16px !important;
      -webkit-appearance: none;
      -moz-appearance: none;
      appearance: none;
    }
  }
</style>
