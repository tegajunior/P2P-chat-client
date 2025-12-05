<template>
  <div class="h-full flex flex-col">
    <!-- Mobile Header -->
    <div
      class="flex items-center justify-between md:hidden px-4 py-3 border-b border-gray-200"
    >
      <div class="flex items-center flex-1">
        <img
          src="../assets/images/chat-app-logo.png"
          alt="Logo"
          class="h-10 w-10"
        />
        <h2 class="text-sm font-semibold ml-3">
          Welcome {{ currentUser?.firstName }}
        </h2>
      </div>
      <!-- Mobile hamburger menu button -->
      <button
        class="p-2 text-gray-600 hover:text-gray-800 rounded"
        aria-label="Toggle menu"
        @click="toggleMobileMenu"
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
            d="M4 6h16M4 12h16M4 18h16"
          ></path>
        </svg>
      </button>
    </div>

    <!-- Mobile Menu Overlay -->
    <transition
      enter-active-class="ease-out duration-300"
      leave-active-class="ease-in duration-200"
      enter-class="opacity-0"
      enter-to-class="opacity-100"
      leave-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showMobileMenu"
        class="fixed inset-0 z-40 md:hidden"
        @click="toggleMobileMenu"
      >
        <div class="absolute inset-0 bg-black bg-opacity-50"></div>
        <transition
          enter-active-class="slide-in-bounce"
          leave-active-class="slide-out"
          enter-class="translate-x-full"
          enter-to-class="translate-x-0"
          leave-class="translate-x-0"
          leave-to-class="translate-x-full"
        >
          <div
            v-if="showMobileMenu"
            class="absolute right-0 top-0 h-full w-64 bg-white shadow-lg p-4 flex flex-col"
            @click.stop
          >
            <button
              @click="toggleMobileMenu"
              class="text-gray-600 self-end mb-4"
              aria-label="Close menu"
            >
              <svg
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
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
            <nav class="space-y-3">
              <button
                @click="viewMyProfile"
                class="w-full flex items-center text-left px-3 py-2 rounded hover:bg-gray-100 text-sm"
              >
                <svg
                  class="w-5 h-5 mr-3 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  ></path>
                </svg>
                View my profile
              </button>
              <button
                @click="logoutFromMenu"
                class="w-full flex items-center text-left px-3 py-2 rounded text-red-600 hover:bg-red-50 text-sm"
              >
                <svg
                  class="w-5 h-5 mr-3 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  ></path>
                </svg>
                Logout
              </button>
            </nav>
          </div>
        </transition>
      </div>
    </transition>

    <!-- Profile Modal -->
    <transition
      enter-active-class="ease-out duration-300"
      leave-active-class="ease-in duration-200"
      enter-class="opacity-0"
      enter-to-class="opacity-100"
      leave-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showProfileModal"
        class="fixed inset-0 z-50 md:hidden flex items-center justify-center px-4"
        @click="closeProfileModal"
      >
        <div class="absolute inset-0 bg-black bg-opacity-50"></div>
        <transition
          enter-active-class="pop-in-bounce"
          leave-active-class="pop-out"
          enter-class="scale-90 opacity-0"
          enter-to-class="scale-100 opacity-100"
          leave-class="scale-100 opacity-100"
          leave-to-class="scale-90 opacity-0"
        >
          <div
            v-if="showProfileModal"
            class="relative bg-white rounded-lg shadow-lg w-full max-w-sm max-h-[80vh] overflow-y-auto p-6"
            @click.stop
          >
            <!-- Close button -->
            <button
              @click="closeProfileModal"
              class="absolute top-4 right-4 text-gray-600 hover:text-gray-800"
              aria-label="Close profile"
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
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>

            <!-- Profile content -->
            <div class="text-center">
              <!-- Avatar -->
              <img
                v-if="currentUser?.avatar"
                :src="currentUser.avatar"
                class="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
              />
              <div
                v-else
                class="w-24 h-24 rounded-full bg-[#6E80A4] flex items-center justify-center text-white text-4xl font-medium mx-auto mb-4"
              >
                {{ currentUser?.firstName?.charAt(0).toUpperCase()
                }}{{ currentUser?.lastName?.charAt(0).toUpperCase() }}
              </div>

              <!-- Name -->
              <h2 class="text-xl font-semibold text-gray-800">
                {{ currentUser?.firstName }} {{ currentUser?.lastName }}
              </h2>

              <!-- You badge -->
              <p class="text-xs font-semibold text-blue-600 mt-1">YOU</p>

              <!-- Email -->
              <p class="text-sm text-gray-600 mt-3">{{ currentUser?.email }}</p>

              <!-- Phone -->
              <p
                v-if="currentUser?.phoneNumber"
                class="text-sm text-gray-600"
              >
                {{ currentUser.phoneNumber }}
              </p>
            </div>

            <!-- Logout button in modal -->
            <button
              @click="logoutFromModal"
              class="w-full mt-6 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </transition>
      </div>
    </transition>

    <!-- Header -->

    <div
      class="hidden lg:flex items-center justify-start border-b border-gray-100"
    >
      <img
        src="../assets/images/chat-app-logo.png"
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
          class="flex items-center justify-between p-4 min-h-[56px] cursor-pointer hover:bg-gray-50 transition"
          @click="selectUser(user)"
        >
          <div class="flex items-center space-x-3">
            <img
              v-if="user?.avatar"
              :src="user?.avatar"
              class="w-10 h-10 rounded-full"
            />
            <div
              v-else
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
          class="flex items-center justify-between p-4 min-h-[56px] cursor-pointer hover:bg-gray-50 transition"
          :class="
            activeUser && activeUser._id === conv._id ? 'bg-gray-100' : ''
          "
          @click="openConversation(conv)"
        >
          <div class="flex items-center space-x-3">
            <div class="relative">
              <img
                v-if="conv?.avatar"
                :src="conv?.avatar"
                class="w-10 h-10 rounded-full object-cover"
              />
              <div
                v-else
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
  import { generateRandomAvatar } from '../utils/avatar'

  type ChatUser = {
    _id: string
    firstName: string
    lastName: string
    email: string
    phoneNumber?: string
    lastMessage?: string
    unread?: number
    avatar?: string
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
        showMobileMenu: false,
        showProfileModal: false,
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

      toggleMobileMenu() {
        this.showMobileMenu = !this.showMobileMenu
      },

      viewMyProfile() {
        this.showMobileMenu = false
        this.showProfileModal = true
      },

      logoutFromMenu() {
        this.showMobileMenu = false
        this.$emit('logout-from-menu')
      },

      closeProfileModal() {
        this.showProfileModal = false
      },

      logoutFromModal() {
        this.showProfileModal = false
        this.$emit('logout-from-menu')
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
          this.users = (rows || [])
            .filter((u: ChatUser) => u._id !== me)
            .map((u: ChatUser) => ({
              ...u,
              avatar: u.avatar || generateRandomAvatar(),
            }))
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
          avatar: peerInfo?.avatar || generateRandomAvatar(),
        })
      },
    },
  })
</script>

<style scoped>
  @keyframes slideInBounce {
    0% {
      transform: translateX(100%);
    }
    70% {
      transform: translateX(-8px);
    }
    100% {
      transform: translateX(0);
    }
  }

  @keyframes slideOutBounce {
    0% {
      transform: translateX(0);
    }
    30% {
      transform: translateX(-8px);
    }
    100% {
      transform: translateX(100%);
    }
  }

  @keyframes popInBounce {
    0% {
      opacity: 0;
      transform: scale(0.9);
    }
    70% {
      transform: scale(1.05);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes popOutBounce {
    0% {
      opacity: 1;
      transform: scale(1);
    }
    30% {
      transform: scale(1.05);
    }
    100% {
      opacity: 0;
      transform: scale(0.9);
    }
  }

  .slide-in-bounce {
    animation: slideInBounce 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }

  .slide-out {
    animation: slideOutBounce 0.2s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }

  .pop-in-bounce {
    animation: popInBounce 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }

  .pop-out {
    animation: popOutBounce 0.2s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }
</style>
