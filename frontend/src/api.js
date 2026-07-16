import axios from 'axios'

// Use VM IP with port 5000 (backend)
const api = axios.create({
  baseURL: 'http://10.0.3.244:5000/api',
  timeout: 300000, // 5 minutes
  headers: {
    'Content-Type': 'application/json'
  }
})

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

export default api
