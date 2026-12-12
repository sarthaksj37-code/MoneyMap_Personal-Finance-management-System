import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Initialize saved theme on startup
try {
  const rawPrefs = localStorage.getItem('moneymap_user_preferences');
  if (rawPrefs) {
    const parsed = JSON.parse(rawPrefs);
    if (parsed.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }
} catch (e) {
  console.warn('Failed to initialize theme:', e);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
