<template>
  <div class="flex h-screen bg-[#89A7D0] overflow-hidden">
    <!-- Main chat card -->
    <div
      class="w-full h-full bg-white shadow-none flex overflow-hidden md:m-auto md:w-11/12 md:h-[90%] md:shadow-md box-border"
    >
      <!-- Sidebar -->
      <ChatSidebar
        ref="sidebar"
        :class="{
          'w-full md:w-1/4 border-r border-gray-200 flex-shrink-0': true,
          // Mobile: Hide sidebar if a chat is active AND the profile is not open
          hidden: activeUser && !showUserProfile,
          flex: !activeUser || showUserProfile, // Show on mobile when no chat is open or if profile is open
          'md:flex': true, // Always show on desktop
        }"
        :currentUser="currentUser"
        :activeUser="activeUser"
        :presence="presence"
        :recents="recents"
        @chat-selected="handleChatSelect"
        @view-my-profile="viewMyProfileFromMenu"
        @logout-from-menu="logout"
      />

      <!-- Chat window -->
      <ChatWindow
        ref="chatWindow"
        :class="{
          'flex-1 mr-0 md:mr-2': true,
          // Mobile: Show only if a user is active AND the profile is NOT open
          hidden: !activeUser || showUserProfile,
          'flex flex-col': activeUser && !showUserProfile,
          'md:flex md:flex-col': true, // Always visible on desktop when active
        }"
        :activeUser="activeUser"
        @preview="onPreview"
        @open="toggleShowProfile"
        @refresh-active="setActiveChat"
        @back="activeUser = null"
        @logout="logout"
      />

      <!-- Optional: User profile panel -->
      <transition
        enter-active-class="profile-slide-in"
        leave-active-class="profile-slide-out"
        enter-class="translate-x-full opacity-0"
        enter-to-class="translate-x-0 opacity-100"
        leave-class="translate-x-0 opacity-100"
        leave-to-class="translate-x-full opacity-0"
      >
        <UserProfile
          v-if="showUserProfile"
          class="w-1/4 border-l border-gray-200"
          :user="activeUser"
          @close="toggleShowProfile"
          @logout="logout"
        />
      </transition>
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import ChatSidebar from '../components/ChatSidebar.vue'
  import ChatWindow from '../components/ChatWindow.vue'
  import UserProfile from '../components/UserProfile.vue'
  import feathersClient, { socket } from '../plugins/feathers'

  let globalDmListener: ((m: any) => void) | null = null

  type ChatUser = {
    _id: string
    firstName?: string
    lastName?: string
    email?: string
    avatar?: string
  }
  type DM = {
    from: string
    to: string
    text: string
    ts: number
    clientId?: string
  }

  export default Vue.extend({
    components: { ChatSidebar, ChatWindow, UserProfile },
    data() {
      return {
        showUserProfile: false,
        currentUser: null as ChatUser | null,
        activeUser: null as ChatUser | null,
        presence: {} as Record<string, boolean>,
        recents: [] as Array<
          ChatUser & { lastMessage?: string; unread?: number }
        >,
        isConnected: false,
      }
    },
    async mounted() {
      socket.removeAllListeners()

      // ---------------- PRESENCE TRACKING ----------------
      socket.on('user:online', ({ userId }) => {
        this.$set(this.presence, String(userId), true)
        console.log('ONLINE:', userId) // Just for debugging
      })
      socket.on('user:offline', ({ userId }) => {
        this.$set(this.presence, String(userId), false)
        console.log('OFFLINE:', userId) // Just for debugging
      })
      socket.on('presence:snapshot', ({ online }) => {
        online.forEach((id: string) =>
          this.$set(this.presence, String(id), true)
        )
        console.log('📸 Presence snapshot:', online)
      })

      // ---------------- DM Listener ----------------
      const attachMessageListener = () => {
        if (globalDmListener) socket.off('dm:receive', globalDmListener)
        socket.removeAllListeners('dm:receive')

        globalDmListener = (m: any) => {
          console.log('📩 [Dashboard] Received message (live/queued):', m)

          const me = this.currentUser?._id
          if (!me) return

          const peerId = m.from === me ? m.to : m.from
          const peerInfo = m.fromUser || {
            _id: peerId,
            name: m.fromUser?.name || 'User',
          }

          // --- Sidebar updates (with badge) ---
          this.ensureRecent(peerInfo)
          let idx = this.recents.findIndex((r) => r._id === peerId)

          if (idx === -1) {
            this.ensureRecent(peerInfo)
            idx = this.recents.findIndex((r) => r._id === peerId)
          }

          if (idx !== -1) {
            const isIncoming = m.from !== me
            const lastText = this.recents[idx].lastMessage || ''

            //  Increment unread for incoming messages only if chat is NOT open
            if (
              isIncoming &&
              (!this.activeUser || this.activeUser._id !== peerId)
            ) {
              const cur = this.recents[idx].unread || 0

              // Only increment if message text differs from last one seen
              if (lastText !== m.text) {
                this.$set(this.recents[idx], 'unread', cur + 1)
                console.log('🔔 Badge incremented for', peerId)
              }
            }

            //  Update the last message AFTER counting unread
            this.$set(this.recents[idx], 'lastMessage', m.text)

            //  Move conversation to top
            const [item] = this.recents.splice(idx, 1)
            this.recents.unshift(item)
            this.recents = [...this.recents] // ensure Vue reactivity
          }

          // --- Forward to ChatWindow ---
          const chat = this.$refs.chatWindow as any
          if (chat && typeof chat.chatOnReceive === 'function') {
            let thread: any[] = []

            if (chat.inbox instanceof Map) thread = chat.inbox.get(peerId) || []
            else if (typeof chat.inbox === 'object')
              thread = chat.inbox[peerId] || []

            const alreadyExists = thread.some(
              (x: any) => x.clientId === m.clientId && x.text === m.text
            )
            if (!alreadyExists) chat.chatOnReceive(m)
          }
        }

        socket.on('dm:receive', globalDmListener)
      }

      attachMessageListener()

      // ---------------- Connect to server ----------------
      try {
        await new Promise<void>((resolve, reject) => {
          if (socket.connected) return resolve()
          socket.once('connect', resolve)
          socket.once('connect_error', reject)
          socket.connect()
        })

        this.isConnected = true
        const saved = localStorage.getItem('user')
        if (!saved) throw new Error('Not authenticated')
        this.currentUser = JSON.parse(saved)

        socket.emit('presence:iam', { userId: this.currentUser?._id })
        socket.emit('presence:who')
        console.log('✅ Socket ready:', socket.id)
      } catch (e) {
        console.error('Dashboard init failed:', e)
        this.$router.push('/login')
      }

      socket.on('connect', () => {
        console.log('🔁 Socket reconnected:', socket.id)
        this.isConnected = true
        if (this.currentUser) {
          socket.emit('presence:iam', { userId: this.currentUser._id })
          socket.emit('presence:who')
        }
        if (!globalDmListener) attachMessageListener()
      })
      socket.on('disconnect', () => (this.isConnected = false))
    },

    methods: {
      async logout() {
        try {
          try {
            // Notify server about going offline
            socket.emit('presence:leave', { userId: this.currentUser?._id })
          } catch (e) {
            console.error('❌ Error notifying server about offline status:', e)
          }
          await feathersClient.logout()
          localStorage.removeItem('user')
          sessionStorage.removeItem('activeChats')
          socket.disconnect()
          console.log('👋 Logged out successfully')
          this.$router.replace('/login')
        } catch (err) {
          console.error('❌ Logout failed:', err)
        }
      },

      handleChatSelect(user: ChatUser) {
        this.setActiveChat(user)
      },

      viewMyProfileFromMenu() {
        // Set the current user as active so profile can display their info
        if (this.currentUser) {
          this.activeUser = this.currentUser
        }
        this.showUserProfile = true
      },

      toggleShowProfile() {
        this.showUserProfile = !this.showUserProfile
      },

      ensureRecent(user: ChatUser) {
        const id = String(user._id)
        const existing = this.recents.find((r) => r._id === id)

        if (!existing) {
          // Initialize unread = 0 so Vue can track future increments
          const newEntry = {
            _id: id,
            firstName: user.firstName || '?',
            lastName: user.lastName,
            email: user.email,
            unread: 0,
            lastMessage: '',
          }
          // Force Vue reactivity
          this.recents.unshift({ ...newEntry })
          this.$forceUpdate()
        }
      },
      // User selected from Sidebar (search result or recent)
      setActiveChat(user: ChatUser) {
        if (!user || !user._id) return
        this.ensureRecent(user)

        const idx = this.recents.findIndex((r) => r._id === user._id)
        if (idx !== -1) {
          // Ensure avatar is preserved from the passed user object
          if (user.avatar && !this.recents[idx].avatar) {
            this.$set(this.recents[idx], 'avatar', user.avatar)
          }
          this.activeUser = this.recents[idx]
          this.$set(this.recents[idx], 'unread', 0)
        }
      },

      // ChatWindow emits preview after sending
      onPreview({ to, text }: { to: string; text: string }) {
        this.ensureRecent({ _id: to })
        const idx = this.recents.findIndex((r) => r._id === to)
        if (idx !== -1) {
          this.$set(this.recents[idx], 'lastMessage', text)
          const [item] = this.recents.splice(idx, 1)
          this.recents.unshift(item)
        }
      },
    },
  })
</script>

<style scoped>
  @keyframes profileSlideIn {
    0% {
      transform: translateX(100%);
      opacity: 0;
    }
    70% {
      transform: translateX(-12px);
    }
    100% {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes profileSlideOut {
    0% {
      transform: translateX(0);
      opacity: 1;
    }
    30% {
      transform: translateX(-12px);
    }
    100% {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  .profile-slide-in {
    animation: profileSlideIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }

  .profile-slide-out {
    animation: profileSlideOut 0.2s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }
</style>
