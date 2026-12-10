import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {Provider} from "react-redux"
import { BrowserRouter } from "react-router-dom";
import './index.css'
import App from './App.jsx'
import store from './redux/store.js'
import { ToastContainer } from "react-toastify";


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <Provider store={store}>
  <App />
  <ToastContainer
    position="top-right"
    autoClose={2000}
    theme="colored"
  />
</Provider>
    </BrowserRouter>
    
  </StrictMode>,
)
