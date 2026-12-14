import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { CatalogProvider } from './context/CatalogContext'
import { LikesProvider } from './context/LikesContext'
import { PlaylistsProvider } from './context/PlaylistsContext'
import { PlayerProvider } from './context/PlayerContext'

// Order matters: Likes and Player use Auth and Toast, so those wrap them
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CatalogProvider>
            <LikesProvider>
              <PlaylistsProvider>
                <PlayerProvider>
                  <App />
                </PlayerProvider>
              </PlaylistsProvider>
            </LikesProvider>
          </CatalogProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
