import Vue from 'vue'
import { Context } from '@nuxt/types'

declare module 'vue/types/options' {
  interface ComponentOptions<V extends Vue> {
    layout?: string | ((ctx: Context) => string)
  }
}
