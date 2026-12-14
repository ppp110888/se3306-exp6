import { defineStore } from 'pinia'

export const useDemo = defineStore('demo', {
  state: () => ({ unsafe: false, virtual: true, fail: false, runtimeError: '' }),
})
