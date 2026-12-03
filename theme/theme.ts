import { createTheme } from '@mui/material/styles';

// Status colors live in lib/status.ts (shared by cards and the timeline); the theme sets the rest.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1f3a5f' },
    background: { default: '#f4f6f8', paper: '#ffffff' },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans KR", sans-serif',
    h6: { fontSize: '1.05rem', fontWeight: 700 },
  },
});
