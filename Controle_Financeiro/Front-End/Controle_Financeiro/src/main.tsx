import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app';
import './index.css';
import { recarregarSeMudou } from './Utils/recarregarSeMudou';
import { acompanharTema } from './Utils/tema';

acompanharTema();
recarregarSeMudou();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
