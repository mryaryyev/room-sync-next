import { createTheme } from '@mui/material/styles';

// Status colors live in lib/status.ts (shared by cards and the timeline); the theme sets the rest.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1f3a5f' },
    background: { default: '#fcfbf7', paper: '#ffffff' },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans KR", sans-serif',
    // One scale for the whole dashboard, a step above MUI's defaults: it is read from a desk
    // at arm's length. Section titles (h6) stand out; captions stay readable (13 px).
    h6: { fontSize: '1.25rem', fontWeight: 700 },
    body2: { fontSize: '0.9375rem' },
    caption: { fontSize: '0.8125rem' },
    overline: { fontSize: '0.8rem' },
  },
});
