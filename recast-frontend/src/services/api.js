import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || 'Something went wrong'
    if (err.response?.status === 401) {
      localStorage.removeItem('recast_token')
      window.location.href = '/login'
    } else if (err.response?.status !== 404) {
      toast.error(message)
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data)
}

export const resumeApi = {
  upload: (file, onProgress) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/resume/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total))
      }
    })
  },
  getStatus: (resumeId) => api.get(`/resume/${resumeId}/status`),
  getAssessment: (resumeId) => api.get(`/resume/${resumeId}/assessment`)
}

export const userApi = {
  getProfile: (username) => api.get(`/users/${username}`),
  updateVisibility: (isPublic) => api.patch('/users/me/visibility', { isPublic }),
  getMyProfile: () => api.get('/users/me'),
  uploadPhoto: (formData) => api.post('/users/me/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export default api
