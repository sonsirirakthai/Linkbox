import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from 'src/boot/axios'

const TOKEN_KEY = 'linkbox_token'
const CURRENT_USER_KEY = 'linkbox_current_user'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const user = ref(null)

  try {
    const savedUser = localStorage.getItem(CURRENT_USER_KEY)
    if (savedUser) {
      user.value = JSON.parse(savedUser)
    }
  } catch {
    user.value = null
  }

  const isAuthenticated = computed(() => Boolean(token.value && user.value))

  const fetchAllUsers = async () => {
    try {
      const response = await api.get('/users')
      return Array.isArray(response.data) ? response.data : []
    } catch (error) {
      if (error.response?.status === 404) {
        return []
      }
      throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง')
    }
  }

  const register = async ({ username, password, displayName }) => {
    const cleanUsername = (username || '').trim()
    if (!cleanUsername) {
      throw new Error('กรุณากรอกชื่อผู้ใช้')
    }
    if (!password || password.length < 6) {
      throw new Error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
    }

    const users = await fetchAllUsers()
    const exists = users.some(
      (u) => (u.username || '').toLowerCase() === cleanUsername.toLowerCase()
    )
    if (exists) {
      throw new Error('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น')
    }

    const response = await api.post('/users', {
      username: cleanUsername,
      displayName: (displayName || cleanUsername).trim(),
      password
    })

    const createdUser = response.data
    const sessionUser = {
      id: createdUser.id,
      username: createdUser.username,
      displayName: createdUser.displayName
    }
    const newToken = `token_${createdUser.id}_${Date.now()}`
    token.value = newToken
    user.value = sessionUser
    localStorage.setItem(TOKEN_KEY, newToken)
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser))

    return sessionUser
  }

  const login = async ({ username, password }) => {
    const cleanUsername = (username || '').trim()
    if (!cleanUsername || !password) {
      throw new Error('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน')
    }

    const users = await fetchAllUsers()
    const found = users.find(
      (u) =>
        (u.username || '').toLowerCase() === cleanUsername.toLowerCase() &&
        u.password === password
    )

    if (!found) {
      throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
    }

    const sessionUser = {
      id: found.id,
      username: found.username,
      displayName: found.displayName || found.username
    }
    const newToken = `token_${found.id}_${Date.now()}`
    token.value = newToken
    user.value = sessionUser
    localStorage.setItem(TOKEN_KEY, newToken)
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser))

    return sessionUser
  }

  const logout = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(CURRENT_USER_KEY)
  }

  return {
    token,
    user,
    isAuthenticated,
    register,
    login,
    logout
  }
})