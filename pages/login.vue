<template>
  <div
    class="bg-white rounded-md absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-md p-8 w-80 max-w-md"
  >
    <div class="flex items-center justify-center mb-6">
      <img
        src="../assets/images/chat-app-logo.png"
        alt="logo"
        class="w-50 h-50"
      />
    </div>

    <form @submit.prevent="login">
      <Input
        v-model="form.email"
        type="email"
        placeholder="Email"
        required
      />
      <Input
        v-model="form.password"
        type="password"
        placeholder="Password"
        required
      />

      <button
        type="submit"
        class="w-full bg-[#6E80A4] hover:bg-[#5B6B8A] text-white py-2 rounded transition"
      >
        Login
      </button>
    </form>

    <p
      v-if="message"
      class="text-center text-sm mt-3 text-green-700"
    >
      {{ message }}
    </p>
    <p
      v-if="error"
      class="text-center text-sm mt-3 text-red-600"
    >
      {{ error }}
    </p>
    <p class="text-center text-sm mt-4 text-gray-700">
      Don’t have an account?
      <NuxtLink
        to="/"
        class="text-[#6E80A4] hover:underline"
        >Sign up</NuxtLink
      >
    </p>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import Input from '../components/UI/Input.vue'
  import feathersClient, { socket } from '../plugins/feathers'
  import { generateRandomAvatar } from '../utils/avatar'

  export default Vue.extend({
    components: { Input },
    data() {
      return {
        form: {
          email: '',
          password: '',
        },
        message: '',
        error: '',
      }
    },
    methods: {
      async login() {
        this.error = ''
        this.message = ''

        try {
          // Ensure socket is connected before login
          if (!socket.connected) {
            await new Promise<void>((resolve, reject) => {
              socket.connect()
              socket.once('connect', resolve)
              socket.once('connect_error', reject)
            })
          }

          // Authenticate via Feathers Local Strategy
          const res = await feathersClient.authenticate({
            strategy: 'local',
            email: this.form.email,
            password: this.form.password,
          })

          // Extract user info and save locally
          const user = res.user
          if (!user) throw new Error('No user returned from server.')

          // Generate a fresh random avatar on every login
          user.avatar = generateRandomAvatar()

          localStorage.setItem('user', JSON.stringify(user))

          // Announce presence to backend for P2P
          socket.emit('presence:iam', { userId: user._id })
          socket.emit('presence:who')

          // Success redirect
          this.message = 'Login successful!'
          this.$router.replace('/dashboard')
        } catch (err: any) {
          console.error('Login failed:', err)
          this.error = 'Invalid email or password.'
        }
      },
    },
  })
</script>
