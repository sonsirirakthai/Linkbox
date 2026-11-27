import { defineStore } from 'pinia'
import { ref } from 'vue'
import { bookmarkService } from '../services/bookmarkService'
import { useAuthStore } from './authStore'

export const useBookmarkStore = defineStore('bookmark', () => {
  const bookmarks = ref([])
  const loading = ref(false)
  const error = ref(null)

  const getCurrentUsername = () => {
    const authStore = useAuthStore()
    return authStore.user?.username?.toLowerCase().trim() || ''
  }

  const fetchBookmarks = async () => {
    const username = getCurrentUsername()
    if (!username) {
      bookmarks.value = []
      return
    }

    loading.value = true
    error.value = null
    try {
      const allData = await bookmarkService.getAll()
      bookmarks.value = Array.isArray(allData)
        ? allData.filter((item) => (item.username || '').toLowerCase().trim() === username)
        : []
    } catch (err) {
      console.error('Failed to fetch bookmarks:', err)
      error.value = err.message || 'โหลดข้อมูลไม่สำเร็จ'
      bookmarks.value = []
    } finally {
      loading.value = false
    }
  }

  const addBookmark = async (payload) => {
    const username = getCurrentUsername()
    loading.value = true
    error.value = null
    try {
      const newItem = await bookmarkService.create({
        title: (payload.title || '').trim(),
        url: (payload.url || '').trim(),
        coverImage: (payload.coverImage || '').trim(),
        coverX: payload.coverX ?? 50,
        coverY: payload.coverY ?? 25,
        coverZoom: payload.coverZoom ?? 1,
        category: (payload.category || '').trim(),
        description: (payload.description || '').trim(),
        username,
        createdAt: new Date().toISOString()
      })
      bookmarks.value.unshift(newItem)
      return newItem
    } catch (err) {
      console.error('Failed to add bookmark:', err)
      error.value = err.message || 'เพิ่มข้อมูลไม่สำเร็จ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateBookmark = async (id, payload) => {
    loading.value = true
    error.value = null
    try {
      const current = bookmarks.value.find((b) => String(b.id) === String(id)) || {}
      const updated = await bookmarkService.update(id, {
        ...current,
        ...payload,
        title: (payload.title ?? current.title ?? '').trim(),
        url: (payload.url ?? current.url ?? '').trim(),
        coverImage: (payload.coverImage ?? current.coverImage ?? '').trim(),
        coverX: payload.coverX ?? current.coverX ?? 50,
        coverY: payload.coverY ?? current.coverY ?? 25,
        coverZoom: payload.coverZoom ?? current.coverZoom ?? 1,
        category: (payload.category ?? current.category ?? '').trim(),
        description: (payload.description ?? current.description ?? '').trim(),
        updatedAt: new Date().toISOString()
      })
      const idx = bookmarks.value.findIndex((b) => String(b.id) === String(id))
      if (idx !== -1) {
        bookmarks.value[idx] = updated
      }
      return updated
    } catch (err) {
      console.error('Failed to update bookmark:', err)
      error.value = err.message || 'แก้ไขข้อมูลไม่สำเร็จ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteBookmark = async (id) => {
    loading.value = true
    error.value = null
    try {
      await bookmarkService.remove(id)
      bookmarks.value = bookmarks.value.filter((b) => String(b.id) !== String(id))
    } catch (err) {
      console.error('Failed to delete bookmark:', err)
      error.value = err.message || 'ลบข้อมูลไม่สำเร็จ'
      throw err
    } finally {
      loading.value = false
    }
  }

  const getBookmarkById = (id) => {
    return bookmarks.value.find((b) => String(b.id) === String(id))
  }

  return {
    bookmarks,
    loading,
    error,
    fetchBookmarks,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    getBookmarkById
  }
})