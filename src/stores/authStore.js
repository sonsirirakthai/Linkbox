import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const USERS_KEY = 'linkbox_users'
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

  const getUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
    } catch {
      return []
    }
  }

  const saveUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }

  const register = async ({ username, password, displayName }) => {
    const cleanUsername = (username || '').trim()
    if (!cleanUsername) {
      throw new Error('กรุณากรอกชื่อผู้ใช้')
    }
    if (!password || password.length < 6) {
      throw new Error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
    }

    const users = getUsers()
    const exists = users.some(
      (u) => u.username.toLowerCase() === cleanUsername.toLowerCase()
    )
    if (exists) {
      throw new Error('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น')
    }

    const newUser = {
      id: Date.now().toString(),
      username: cleanUsername,
      displayName: (displayName || cleanUsername).trim(),
      password
    }
    users.push(newUser)
    saveUsers(users)

    const sessionUser = {
      id: newUser.id,
      username: newUser.username,
      displayName: newUser.displayName
    }
    const newToken = `token_${newUser.id}_${Date.now()}`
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

    const users = getUsers()
    const found = users.find(
      (u) =>
        u.username.toLowerCase() === cleanUsername.toLowerCase() &&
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
