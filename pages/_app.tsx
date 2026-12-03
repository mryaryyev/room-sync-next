import { useState } from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AppCacheProvider } from '@mui/material-nextjs/v16-pagesRouter';
import { ApolloProvider } from '@apollo/client/react';
import { createApolloClient } from '@/apollo/client';
import { theme } from '@/theme/theme';

export default function App(props: AppProps) {
  const { Component, pageProps } = props;
  // One client per browser tab (and per server render), created once, not on every render.
  const [client] = useState(createApolloClient);

  return (
    <AppCacheProvider {...props}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <ApolloProvider client={client}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Component {...pageProps} />
        </ThemeProvider>
      </ApolloProvider>
    </AppCacheProvider>
  );
}
