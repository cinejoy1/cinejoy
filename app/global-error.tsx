'use client';

export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ background: '#050505', color: '#fff', fontFamily: 'system-ui, sans-serif', textAlign: 'center', paddingTop: '20vh' }}>
        <title>Something went wrong | Cinejoy</title>
        <h1>Something went wrong</h1>
        <p>Please reload the page to try again.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ padding: '12px 24px', cursor: 'pointer', border: 0, borderRadius: 8, background: '#C6FC16', color: '#050505', fontWeight: 700 }}>
          Reload
        </button>
      </body>
    </html>
  );
}
