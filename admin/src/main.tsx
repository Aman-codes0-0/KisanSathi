import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import App from './App';
import './index.css';

const apiOrigin = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
if (apiOrigin) {
  axios.defaults.baseURL = apiOrigin;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

