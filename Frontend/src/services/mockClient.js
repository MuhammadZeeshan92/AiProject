import axios from 'axios'

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 1000,
})

export function createMockResponse(data, delay = 350) {
  return apiClient.request({
    url: '/mock',
    method: 'get',
    adapter: () =>
      new Promise((resolve) => {
        window.setTimeout(() => {
          resolve({
            data,
            status: 200,
            statusText: 'OK',
            headers: {},
            config: {},
            request: {},
          })
        }, delay)
      }),
  })
}
