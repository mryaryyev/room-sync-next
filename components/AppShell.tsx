import type { ReactNode } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { LocalClock } from '@/components/LocalClock';
import { ConnectionBadge } from '@/features/live/ConnectionBadge';
import { useLiveRefetch } from '@/features/live/useLiveRefetch';
import { PropertySelect } from '@/features/property/PropertySelect';
import { useProperties } from '@/features/property/useProperties';

export interface ShellProperty {
  id: string;
  timezone: string;
}

const PAGES = [
  { href: '/', label: 'Genel bakış' },
  { href: '/timeline', label: 'Zaman çizelgesi' },
];

interface Props {
  /** Page name in the browser tab; the home page leaves it out. */
  title?: string;
  /** The page body, once the property is known. */
  children: (property: ShellProperty) => ReactNode;
}

/**
 * Header, page tabs and property choice shared by every page. The selected property lives in
 * the URL (?property=1) so a reload keeps it, and the tabs carry it over to the other page.
 */
export function AppShell({ title, children }: Props) {
  const router = useRouter();
  const { data, error } = useProperties();
  const properties = data?.properties ?? [];

  const asked = router.isReady ? router.query.property : undefined;
  const property = properties.find((p) => p.id === asked) ?? properties[0];

  // Mounted once per page, so live updates keep working on whichever page is open.
  useLiveRefetch(property?.id);

  const select = (id: string) =>
    void router.replace({ query: { ...router.query, property: id } }, undefined, { shallow: true });
  const keep = typeof asked === 'string' ? { property: asked } : {};

  return (
    <>
      <Head>
        <title>{[title, property?.name, 'room-sync'].filter(Boolean).join(' · ')}</title>
      </Head>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
      >
        <Stack sx={{ alignItems: 'center', gap: 0.75, px: 1.5, pt: 1.5, pb: 1.25 }}>
          {/* A motel usually has one property: then its name is the title, no selector. */}
          {properties.length > 1 ? (
            <PropertySelect properties={properties} value={property?.id} onChange={select} />
          ) : (
            <Typography
              component="h1"
              noWrap
              sx={{ fontSize: { xs: '1.35rem', sm: '1.6rem' }, fontWeight: 700, lineHeight: 1.2 }}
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
            aria-label="Sayfalar"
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
                  {page.label}
                </Box>
              );
            })}
          </Box>
        </Stack>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 2, px: { xs: 1.5, sm: 3 } }}>
        {error && !data && <Alert severity="error">Tesisler alınamadı. API çalışıyor mu?</Alert>}
        {!data && !error && <Skeleton variant="rounded" height={240} />}
        {data && !property && <Alert severity="info">Kayıtlı tesis yok.</Alert>}
        {property && <Box key={property.id}>{children(property)}</Box>}
      </Container>
    </>
  );
}
