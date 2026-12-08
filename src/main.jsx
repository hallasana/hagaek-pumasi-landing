import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { captureUtm, loadGtm } from './lib/analytics.js'
import './styles.css'

captureUtm()
loadGtm()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
