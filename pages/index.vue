<template>
  <div class="min-h-screen flex items-center justify-center p-4 bg-gray-50">
    <div class="bg-white rounded-md shadow-md p-8 w-full max-w-md">
      <div class="flex items-center">
        <img
          src="../assets/images/chat-app-logo.png"
          alt="logo"
          class="w-50 h-50 mb-2"
        />
      </div>

      <form @submit.prevent="signUp">
        <Input
          v-model="form.firstName"
          type="text"
          placeholder="First Name"
          required
        />
        <Input
          v-model="form.lastName"
          type="text"
          placeholder="Last Name"
          required
        />
        <Input
          v-model="form.email"
          type="email"
          placeholder="Email"
          required
        />
        <Input
          v-model="form.phoneNumber"
          type="tel"
          placeholder="Phone Number"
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
          :disabled="isLoading"
          class="w-full bg-[#6E80A4] hover:bg-[#5B6B8A] disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-2 rounded transition flex items-center justify-center gap-2"
        >
          <Spinner
            v-if="isLoading"
            color="white"
          />
          <span>{{ isLoading ? 'Signing up...' : 'Sign Up' }}</span>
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
        Already have an account?
        <NuxtLink
          to="/login"
          class="text-[#6E80A4] hover:underline"
          >Log in</NuxtLink
        >
      </p>
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue'
  import Input from '../components/UI/Input.vue'
  import Spinner from '../components/UI/Spinner.vue'
  import feathersClient from '../plugins/feathers'
  import { generateRandomAvatar } from '../utils/avatar'

  export default Vue.extend({
    components: { Input, Spinner },
    data() {
      return {
        form: {
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: '',
          password: '',
        },
        message: '',
        error: '',
        isLoading: false,
      }
    },
    methods: {
      async signUp() {
        this.message = ''
        this.error = ''
        this.isLoading = true

        try {
          // Ensure socket connection
          const socket = (feathersClient as any).io
          if (socket && !socket.connected) {
            await new Promise<void>((resolve, reject) => {
              socket.connect()
              socket.on('connect', resolve)
              socket.on('connect_error', reject)
            })
          }

          // Use the Feathers client directly instead of Axios
          const res = await feathersClient.service('users').create(this.form)

          // Generate and store avatar for new user
          if (res) {
            res.avatar = generateRandomAvatar()
          }

          this.message = `${res.email} registered successfully`

          // Reset form
          this.form = {
            firstName: '',
            lastName: '',
            email: '',
            phoneNumber: '',
            password: '',
          }

          // Redirect after short delay
          setTimeout(() => {
            this.$router.push('/login')
          }, 1500)
        } catch (err: any) {
          console.error('Signup failed:', err)
          this.error =
            err.message ||
            err.response?.data?.message ||
            'Failed to sign up. Try again.'
          this.isLoading = false
        }
      },
    },
  })
</script>
