import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app';
import './index.css';
import { recarregarSeMudou } from './Utils/recarregarSeMudou';

recarregarSeMudou();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
