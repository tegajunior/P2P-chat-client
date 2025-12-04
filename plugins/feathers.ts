// plugins/feathers.ts
import { feathers, Application } from '@feathersjs/feathers'
import socketio from '@feathersjs/socketio-client'
import io from 'socket.io-client'
import auth, { AuthenticationClient } from '@feathersjs/authentication-client'

const API_URL = process.env.SOCKET_URL || 'http://localhost:4000'

// 👇 Extend Feathers app type to include authentication methods
export type FeathersApp = Application & AuthenticationClient

export const socket = io(API_URL, {
  transports: ['websocket'],
  withCredentials: true,
})

// 👇 Explicitly tell TypeScript this is a Feathers app with auth
const feathersClient: FeathersApp = feathers() as FeathersApp

feathersClient.configure(socketio(socket)).configure(
  auth({
    storage: window.localStorage,
    storageKey: 'feathers-jwt',
  })
)

// Optional: handle auto reauth when socket reconnects
socket.on('connect', async () => {
  try {
    const res = await feathersClient.reAuthenticate()
    const user = res?.user
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
      socket.emit('presence:iam', { userId: user._id })
      socket.emit('presence:who')
    }
  } catch {
    // not logged in; ignore
  }
})

export default feathersClient
