import type { Socket } from 'socket.io-client'

declare module 'vue/types/vue' {
  interface Vue {
    $socket: Socket
  }
}

declare module '@nuxt/types' {
  interface Context {
    $socket: Socket
  }
  interface NuxtAppOptions {
    $socket: Socket
  }
}

declare module 'vuex/types/index' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Store<S> {
    $socket: Socket
  }
}
