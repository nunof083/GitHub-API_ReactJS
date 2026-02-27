import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './pages/app'
import { ThemeProvider } from './contexts/themeContext'
import './index.scss'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>,
)
