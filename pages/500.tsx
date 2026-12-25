import Head from 'next/head';

// Next.js shows this instead of app/error.tsx when a page that is not stored yet
// fails on the server, for example while TMDB is down. The error is not cached,
// so opening the same address again is a real retry.
export default function ServerError() {
  return (
    <>
      <Head>
        <title>This page could not be loaded | FlixTor</title>
        <meta name="robots" content="noindex" />
        <style>{'body{margin:0;background:#06080C;color:#fff;font-family:system-ui,sans-serif}'}</style>
      </Head>
      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 28 }}>This page could not be loaded</h1>
        <p style={{ margin: 0, color: '#9ca3af' }}>Our movie data source may be busy. Please try again in a moment.</p>
        {/* An empty address reloads the current page, even without JavaScript. */}
        <a href="" style={{ padding: '12px 24px', borderRadius: 8, background: '#01FAFD', color: '#06080C', fontWeight: 700, textDecoration: 'none' }}>
          Try again
        </a>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load is safer after a server error */}
        <a href="/" style={{ color: '#9ca3af' }}>Back to the homepage</a>
      </main>
    </>
  );
}
