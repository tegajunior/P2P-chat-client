import io, { Socket } from 'socket.io-client'
import { Plugin } from '@nuxt/types'

declare module '@nuxt/types' {
  interface Context {
    $socket: Socket
  }
  interface NuxtAppOptions {
    $socket: Socket
  }
}

const socketPlugin: Plugin = (_ctx, inject) => {
  const socket = io(process.env.SOCKET_URL || 'http://localhost:4000', {
    transports: ['websocket'],
    autoConnect: false,
  })
  inject('socket', socket)
}

export default socketPlugin
