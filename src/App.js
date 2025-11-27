import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { AuthProvider } from './context/AuthContext';
import { FormUIProvider } from './context/FormUIContext';
import { store } from './state/formSlice';
import FormBuilder from './components/FormBuilder';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AuthProvider>
          <FormUIProvider>
            <FormBuilder />
          </FormUIProvider>
        </AuthProvider>
      </BrowserRouter>
    </Provider>
  );
}

export default App; 