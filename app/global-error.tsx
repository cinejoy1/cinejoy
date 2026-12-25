'use client';

export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ background: '#06080C', color: '#fff', fontFamily: 'system-ui, sans-serif', textAlign: 'center', paddingTop: '20vh' }}>
        <title>Something went wrong | FlixTor</title>
        <h1>Something went wrong</h1>
        <p>Please reload the page to try again.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ padding: '12px 24px', cursor: 'pointer' }}>
          Reload
        </button>
      </body>
    </html>
  );
}
