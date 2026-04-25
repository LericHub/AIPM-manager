import React from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import { XProvider } from '@ant-design/x'
import App from './app/App'
import 'antd/dist/reset.css'
import './styles/index.css'

const container = document.getElementById('root')
if (container) {
  const root = createRoot(container)
  root.render(
    <React.StrictMode>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
            fontSize: 14,
          },
        }}
      >
        <XProvider>
          <App />
        </XProvider>
      </ConfigProvider>
    </React.StrictMode>
  )
}
