import React from 'react';
import { Routes, Route } from 'react-router-dom';

import AppLayout from './components/AppLayout';
import AuthPage from './components/AuthPage';
import Callback from './components/Callback';
import Home from './components/Home';
import Search from './components/Search';
import LikedSongs from './components/LikedSongs';
import ArtistPage from './components/ArtistPage';
import AlbumPage from './components/AlbumPage';
import PlaylistPage from './components/PlaylistPage';
import AdminPanel from './components/AdminPanel';
import NotFound from './components/NotFound';
import ProtectedRoute from './components/ProtectedRoute';

// All shared data now lives in Context (see main.jsx), so App only decides which page to show
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/callback" element={<Callback />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="liked-songs" element={<LikedSongs />} />
        <Route path="playlist/:playlistId" element={<PlaylistPage />} />
        <Route path="artist/:artistId" element={<ArtistPage />} />
        <Route path="album/:albumId" element={<AlbumPage />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}


  
    
   
      
 
  
 
         
