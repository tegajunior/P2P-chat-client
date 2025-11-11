<template>
  <div class="h-full flex flex-col">
    <!-- Mobile Header -->
    <div
      class="flex items-center justify-between lg:hidden px-4 py-3 border-b border-gray-200"
    >
      <img
        src="../assets/images/logo.png"
        alt="Logo"
        class="h-24 w-24"
      />
      <h2 class="text-[12px] font-bold mt-2">
        Welcome {{ currentUser?.firstName }}
      </h2>
    </div>
    <!-- Header -->

    <div
      class="hidden lg:flex items-center justify-start border-b border-gray-100"
    >
      <img
        src="../assets/images/logo.png"
        alt="Logo"
        class="h-24 w-24"
      />
    </div>

    <!-- Search -->
    <div class="p-3 border-b border-gray-100">
      <SearchInput
        v-model="search"
        placeholder="Search"
      />
    </div>

    <!-- Body -->
    <div class="flex-1 overflow-y-auto">
      <!-- Loader -->
      <div
        v-if="isLoading"
        class="text-center text-gray-500 text-sm py-3"
      >
        Searching...
      </div>

      <!-- Search Results -->
      <div v-if="users.length > 0">
        <p class="px-3 py-1 text-xs text-gray-400 uppercase">Search Results</p>
        <div
          v-for="user in users"
          :key="user._id"
          class="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 transition"
          @click="selectUser(user)"
        >
          <div class="flex items-center space-x-3">
            <div
              class="w-10 h-10 rounded-full bg-[#6E80A4] flex items-center justify-center text-white text-xl font-medium"
            >
              {{ user?.firstName.charAt(0).toUpperCase()
              }}{{ user?.lastName.charAt(0).toUpperCase() }}
            </div>
            <div>
              <p class="font-semibold text-gray-800">
                {{ `${user.firstName} ${user.lastName}` }}
              </p>
              <p class="text-sm text-gray-500 truncate w-40">
                {{ user.email }}
              </p>
            </div>
          </div>
          <span
            v-if="isOnline(user._id)"
            class="w-2.5 h-2.5 bg-green-500 rounded-full"
            title="Online"
          />
        </div>
      </div>

      <!-- Recents -->
      <div
        v-else
        :key="recents.map((r) => `${r._id}-${r.unread}`).join(',')"
      >
        <p
          v-if="recents.length"
          class="px-3 py-1 text-xs text-gray-400 uppercase"
        >
          Recent Chats
        </p>

        <div
          v-for="conv in recents"
          :key="conv._id"
          class="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 transition"
          :class="
            activeUser && activeUser._id === conv._id ? 'bg-gray-100' : ''
          "
          @click="openConversation(conv)"
        >
          <div class="flex items-center space-x-3">
            <div class="relative">
              <div
                class="w-10 h-10 text-xl rounded-full bg-[#6E80A4] flex items-center justify-center text-white font-medium"
              >
                {{ conv?.firstName.charAt(0).toUpperCase()
                }}{{ conv?.lastName.charAt(0).toUpperCase() }}
              </div>
              <span
                v-if="isOnline(conv._id)"
                class="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"
              />
            </div>

            <div>
              <p class="font-semibold text-gray-800">
                {{ `${conv.firstName} ${conv.lastName}` }}
              </p>
              <p class="text-sm text-gray-500 truncate w-40">
                {{ conv.lastMessage || 'No messages yet' }}
              </p>
            </div>
          </div>

          <div v-if="Number(conv.unread || 0) > 0">
            <span
              class="flex items-center justify-center w-4 h-4 text-[10px] bg-[#3758F9] text-white rounded-full transition-all duration-150"
            >
              {{ conv.unread }}
            </span>
          </div>
        </div>

        <div
          v-if="recents.length === 0"
          class="text-center text-gray-400 text-sm py-3"
        >
          No active chats yet
        </div>
      </div>

      <!-- Empty search -->
      <div
        v-if="search && !isLoading && users.length === 0"
        class="text-center text-gray-400 text-sm py-3"
      >
        No users found
      </div>
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import SearchInput from './UI/SearchInput.vue'
  import feathersClient from '../plugins/feathers'

  type ChatUser = {
    _id: string
    firstName: string
    lastName: string
    email: string
    phoneNumber?: string
    lastMessage?: string
    unread?: number
  }

  export default Vue.extend({
    components: { SearchInput },
    props: {
      currentUser: { type: Object as () => ChatUser | null, default: null },
      activeUser: { type: Object as () => ChatUser | null, default: null },
      presence: {
        type: Object as () => Record<string, boolean>,
        default: () => ({}),
      },
      recents: { type: Array as () => Array<any>, default: () => [] },
    },
    data() {
      return {
        search: '',
        users: [] as ChatUser[],
        isLoading: false,
        debounceTimer: null as any,
      }
    },
    watch: {
      search(newVal: string) {
        clearTimeout(this.debounceTimer)
        if (!newVal.trim()) {
          this.users = []
          return
        }
        this.debounceTimer = setTimeout(
          () => this.searchUsers(newVal.trim()),
          300
        )
      },
    },
    methods: {
      // Check online presence for a user
      isOnline(userId: string): boolean {
        return !!this.presence && !!(this.presence as any)[userId]
      },

      // Search users in DB
      async searchUsers(term: string) {
        this.isLoading = true
        try {
          const res = await feathersClient.service('users').find({
            query: {
              $or: [
                { email: { $regex: term, $options: 'i' } },
                { phoneNumber: { $regex: term, $options: 'i' } },
              ],
              $limit: 10,
            },
          })
          const rows = Array.isArray(res) ? res : (res as any).data
          const me = (this.currentUser as any)?._id
          this.users = (rows || []).filter((u: ChatUser) => u._id !== me)
        } catch (e) {
          console.error('Search failed:', e)
        } finally {
          this.isLoading = false
        }
      },

      // When selecting a search result
      selectUser(user: ChatUser) {
        if (!user || !user._id) return
        this.openConversation(user)
        this.search = ''
        this.users = []
      },

      // Unified handler for opening a chat (from search or recents)
      openConversation(conv: ChatUser) {
        // Reset unread count
        const idx = this.recents.findIndex(
          (r) => String(r._id) === String(conv._id)
        )
        if (idx !== -1) {
          this.$set(this.recents[idx], 'unread', 0)
        }
        // Emit to parent so ChatWindow can switch
        this.$emit('chat-selected', conv)
      },

      // When a new message arrives from someone else
      onIncoming(peerId: string, text: string, peerInfo?: any) {
        const idx = this.recents.findIndex(
          (r) => String(r._id) === String(peerId)
        )

        if (idx !== -1) {
          // Update preview and unread count
          const r = this.recents[idx]
          r.lastMessage = text
          r.unread = (r.unread || 0) + 1
          const [item] = this.recents.splice(idx, 1)
          this.recents.unshift(item)
          return
        }

        // If new contact, create a minimal entry
        const name = peerInfo?.name || peerInfo?.email || 'User'
        this.recents.unshift({
          _id: peerId,
          firstName: peerInfo?.firstName,
          lastName: peerInfo?.lastName,
          lastMessage: text,
          unread: 1,
        })
      },
    },
  })
</script>
