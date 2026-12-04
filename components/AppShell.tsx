import type { ReactNode } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import NativeSelect from '@mui/material/NativeSelect';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { LocalClock } from '@/components/LocalClock';
import { ConnectionBadge } from '@/features/live/ConnectionBadge';
import { useLiveRefetch } from '@/features/live/useLiveRefetch';
import { PropertySelect } from '@/features/property/PropertySelect';
import { useProperties } from '@/features/property/useProperties';
import { LOCALES, LOCALE_NAMES } from '@/lib/i18n';
import { useWords } from '@/lib/useWords';

export interface ShellProperty {
  id: string;
  timezone: string;
}

const PAGES = [
  { href: '/', key: 'app.pages.overview' },
  { href: '/timeline', key: 'app.pages.timeline' },
] as const;

interface Props {
  /** The page body, once the property is known. */
  children: (property: ShellProperty) => ReactNode;
}

/**
 * Header, page tabs and property choice shared by every page. The selected property lives in
 * the URL (?property=1) so a reload keeps it, and the tabs carry it over to the other page.
 */
export function AppShell({ children }: Props) {
  const router = useRouter();
  const { t } = useWords();
  const { data, error } = useProperties();
  const properties = data?.properties ?? [];

  const asked = router.isReady ? router.query.property : undefined;
  const property = properties.find((p) => p.id === asked) ?? properties[0];

  // Mounted once per page, so live updates keep working on whichever page is open.
  useLiveRefetch(property?.id);

  const select = (id: string) =>
    void router.replace({ query: { ...router.query, property: id } }, undefined, { shallow: true });
  const keep = typeof asked === 'string' ? { property: asked } : {};
  // The home page's tab title is just the property; other pages add their own name.
  const page = PAGES.find((p) => p.href === router.pathname && p.href !== '/');

  return (
    <>
      <Head>
        <title>
          {[page && t(page.key), property?.name, 'room-sync'].filter(Boolean).join(' · ')}
        </title>
      </Head>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
      >
        <LanguageSwitch />
        <Stack sx={{ alignItems: 'center', gap: 0.75, px: 1.5, pt: 1.5, pb: 1.25 }}>
          {/* A motel usually has one property: then its name is the title, no selector. */}
          {properties.length > 1 ? (
            <PropertySelect properties={properties} value={property?.id} onChange={select} />
          ) : (
            <Typography
              component="h1"
              noWrap
              sx={{
                fontSize: { xs: '1.35rem', sm: '1.6rem' },
                fontWeight: 700,
                lineHeight: 1.2,
                // Room for the language switch on both sides, so a long name never runs under it.
                // On a phone the switch is a small select, so the name keeps most of the row.
                maxWidth: { xs: 'calc(100% - 128px)', sm: 'calc(100% - 240px)' },
              }}
            >
              {property?.name ?? 'room-sync'}
            </Typography>
          )}
          <Stack
            direction="row"
            sx={{ alignItems: 'center', gap: 0.75, color: 'text.secondary', fontSize: '0.9rem' }}
          >
            {property && (
              <>
                <LocalClock timeZone={property.timezone} />
                <span aria-hidden>·</span>
              </>
            )}
            <ConnectionBadge />
          </Stack>
          <Box
            component="nav"
            aria-label={t('app.nav')}
            sx={{
              display: 'flex',
              gap: 0.5,
              p: 0.5,
              mt: 0.5,
              borderRadius: 999,
              bgcolor: 'grey.100',
            }}
          >
            {PAGES.map((page) => {
              const active = router.pathname === page.href;
              return (
                <Box
                  key={page.href}
                  component={Link}
                  href={{ pathname: page.href, query: keep }}
                  aria-current={active ? 'page' : undefined}
                  sx={{
                    px: { xs: 2, sm: 2.5 },
                    py: 0.75,
                    borderRadius: 999,
                    fontSize: { xs: '0.95rem', sm: '1rem' },
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    textDecoration: 'none',
                    color: active ? 'primary.contrastText' : 'text.secondary',
                    bgcolor: active ? 'primary.main' : 'transparent',
                    '&:hover': { bgcolor: active ? 'primary.main' : 'grey.200' },
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: 2,
                    },
                  }}
                >
                  {t(page.key)}
                </Box>
              );
            })}
          </Box>
        </Stack>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 2, px: { xs: 1.5, sm: 3 } }}>
        {error && !data && <Alert severity="error">{t('app.propertiesError')}</Alert>}
        {!data && !error && <Skeleton variant="rounded" height={240} />}
        {data && !property && <Alert severity="info">{t('app.noProperty')}</Alert>}
        {property && <Box key={property.id}>{children(property)}</Box>}
      </Container>
    </>
  );
}

/**
 * KO · TR · EN in the header's corner (a small select on a phone). Switching keeps the page and
 * the chosen property; the language is part of the URL ("/", "/tr", "/en"), so a reload or a
 * shared link keeps it too.
 */
function LanguageSwitch() {
  const router = useRouter();
  const { t } = useWords();
  const href = { pathname: router.pathname, query: router.query };
  return (
    <Box
      component="nav"
      aria-label={t('app.language')}
      sx={{ position: 'absolute', top: 8, right: { xs: 8, sm: 16 }, zIndex: 1 }}
    >
      <NativeSelect
        disableUnderline
        value={router.locale}
        onChange={(e) => void router.push(href, undefined, { locale: e.target.value })}
        inputProps={{ 'aria-label': t('app.language') }}
        sx={{ display: { xs: 'inline-flex', sm: 'none' }, fontSize: '0.8rem', fontWeight: 700 }}
      >
        {LOCALES.map((locale) => (
          <option key={locale} value={locale}>
            {locale.toUpperCase()}
          </option>
        ))}
      </NativeSelect>
      <Stack direction="row" sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.25 }}>
        {LOCALES.map((locale) => {
          const active = router.locale === locale;
          return (
            <Box
              key={locale}
              component={Link}
              href={href}
              locale={locale}
              lang={locale}
              title={LOCALE_NAMES[locale]}
              aria-current={active ? 'true' : undefined}
              sx={{
                px: 0.75,
                py: 0.25,
                borderRadius: 1,
                fontSize: '0.75rem',
                fontWeight: 700,
                textDecoration: 'none',
                color: active ? 'primary.main' : 'text.secondary',
                bgcolor: active ? 'grey.100' : 'transparent',
                '&:hover': { bgcolor: 'grey.100' },
              }}
            >
              {locale.toUpperCase()}
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
