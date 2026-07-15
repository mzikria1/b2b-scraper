import axios from 'axios'

// Direct IP to backend
const api = axios.create({
  baseURL: 'http://10.0.3.244:5000/api',
  timeout: 60000
})

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

export default api
