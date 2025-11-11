<template>
  <div class="flex h-screen bg-[#89A7D0]">
    <!-- Main chat card -->
    <div class="m-auto bg-white w-11/12 h-[90%] shadow-md flex overflow-hidden">
      <!-- Sidebar -->
      <ChatSidebar
        ref="sidebar"
        class="w-1/4 border-r border-gray-200"
        :currentUser="currentUser"
        :activeUser="activeUser"
        :presence="presence"
        :recents="recents"
        @chat-selected="setActiveChat"
      />

      <!-- Chat window -->
      <ChatWindow
        ref="chatWindow"
        class="flex-1 mr-2"
        :activeUser="activeUser"
        @preview="onPreview"
        @open="toggleShowProfile"
        @refresh-active="setActiveChat"
      />

      <!-- Optional: User profile panel -->
      <UserProfile
        class="w-1/4 border-l border-gray-200"
        :user="activeUser"
        v-if="showUserProfile"
        @close="toggleShowProfile"
      />
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import ChatSidebar from '../components/ChatSidebar.vue'
  import ChatWindow from '../components/ChatWindow.vue'
  import UserProfile from '../components/UserProfile.vue'
  import { socket } from '../plugins/feathers'

  let globalDmListener: ((m: any) => void) | null = null

  type ChatUser = { _id: string; name?: string; email?: string }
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
      console.log('🚀 Dashboard mounted — setting up socket listeners...')
      socket.removeAllListeners()

      // ---------------- Presence tracking ----------------
      socket.on('user:online', ({ userId }) => {
        this.$set(this.presence, String(userId), true)
        console.log('🟢 ONLINE:', userId)
      })
      socket.on('user:offline', ({ userId }) => {
        this.$set(this.presence, String(userId), false)
        console.log('🔴 OFFLINE:', userId)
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
            this.$set(this.recents[idx], 'lastMessage', m.text)

            // ✅ Increment unread for incoming messages only if chat is NOT open
            if (
              isIncoming &&
              (!this.activeUser || this.activeUser._id !== peerId)
            ) {
              const cur = this.recents[idx].unread || 0
              this.$set(this.recents[idx], 'unread', cur + 1)
              console.log('🔔 Badge incremented for', peerId)
              this.recents = [...this.recents]
            }

            // Move conversation to top
            const [item] = this.recents.splice(idx, 1)
            this.recents.unshift(item)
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
        attachMessageListener()
      })
      socket.on('disconnect', () => (this.isConnected = false))
    },

    methods: {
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
            name: user.name || user.email || 'User',
            email: user.email,
            unread: 0,
            lastMessage: '',
          }
          // Force Vue reactivity
          this.recents.unshift({ ...newEntry })
          this.$forceUpdate()
        }
      },
      // ✅ user selected from Sidebar (search result or recent)
      setActiveChat(user: ChatUser) {
        if (!user || !user._id) return
        this.ensureRecent(user)

        const idx = this.recents.findIndex((r) => r._id === user._id)
        if (idx !== -1) {
          this.activeUser = this.recents[idx]
          this.$set(this.recents[idx], 'unread', 0)
          console.log('💬 Active chat set to', user.name || user._id)
        }
      },

      // ✅ ChatWindow emits preview after sending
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
