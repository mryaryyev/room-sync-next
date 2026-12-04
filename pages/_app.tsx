import { useState } from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AppCacheProvider } from '@mui/material-nextjs/v16-pagesRouter';
import { ApolloProvider } from '@apollo/client/react';
import { appWithTranslation } from 'next-i18next/pages';
import { createApolloClient } from '@/apollo/client';
import { i18nConfig } from '@/lib/i18n';
import { theme } from '@/theme/theme';

function App(props: AppProps) {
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

// Gives every page the translations its getStaticProps loaded (useTranslation).
export default appWithTranslation(App, i18nConfig);
