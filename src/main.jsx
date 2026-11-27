import React from 'react';
import ReactDOM from 'react-dom/client';
import '../css/style.css';
import './styles/react-overrides.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
