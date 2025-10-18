"use client";
import React, { useState, useEffect } from 'react';
import { Provider } from 'react-redux';
import { store, persistor } from '../store/store';
import { PersistGate } from 'redux-persist/integration/react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { getTheme } from '../lib/theme';
import { ThemeModeContext } from '../lib/themeContext';

export default function RootLayout({ children }) {
  const [mode, setMode] = useState('light');
  useEffect(()=>{
    const saved = typeof window !== 'undefined' && localStorage.getItem('muiMode');
    if (saved) setMode(JSON.parse(saved));
  },[]);
  useEffect(()=>{ if (typeof window !== 'undefined') localStorage.setItem('muiMode', JSON.stringify(mode)); },[mode]);

  return (
    <html lang="en">
      <body>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <ThemeModeContext.Provider value={{ mode, setMode }}>
              <ThemeProvider theme={getTheme(mode)}>
                <CssBaseline />
                {children}
              </ThemeProvider>
            </ThemeModeContext.Provider>
          </PersistGate>
        </Provider>
      </body>
    </html>
  );
}
