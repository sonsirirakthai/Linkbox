import { api } from '../boot/axios'

const RESOURCE = '/bookmarks'

export const bookmarkService = {
  async getAll(username) {
    const response = await api.get(RESOURCE, {
      params: username ? { username } : {}
    })
    return response.data
  },

  async create(payload) {
    const response = await api.post(RESOURCE, payload)
    return response.data
  },

  async update(id, payload) {
    const response = await api.put(`${RESOURCE}/${id}`, payload)
    return response.data
  },

  async remove(id) {
    const response = await api.delete(`${RESOURCE}/${id}`)
    return response.data
  }
}