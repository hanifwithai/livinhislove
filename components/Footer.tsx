// components/Footer.tsx

export default function Footer() {
  return (
    <footer style={{ background: '#f5f1e9', color: '#20201e', fontFamily: 'Arial, sans-serif', padding: '32px 0', marginTop: '32px', borderTop: '1px solid #ece6dc' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 1.5rem', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Aksara Kasih</div>
        <div style={{ fontSize: 14, color: '#69665f' }}>Novel, catatan harian, dan cerita yang tinggal lebih lama.</div>
        <div style={{ marginTop: 8, fontSize: 15 }}>
          <span style={{ marginRight: 12 }}>
            <a href="https://instagram.com/hanifudinfuadii" target="_blank" rel="noopener" style={{ color: '#9a674d', textDecoration: 'none' }}>
              Instagram: @hanifudinfuadii
            </a>
          </span>
          <span style={{ marginRight: 12 }}>
            <a href="mailto:framedbyheart@outlook.com" style={{ color: '#9a674d', textDecoration: 'none' }}>
              Email: framedbyheart@outlook.com
            </a>
          </span>
          <span>
            <a href="https://wa.me/6285119723762" target="_blank" rel="noopener" style={{ color: '#9a674d', textDecoration: 'none' }}>
              WA: 0851 1972 3762
            </a>
          </span>
        </div>
        <div style={{ fontSize: 13, color: '#999', marginTop: 4 }}>
          &copy; {new Date().getFullYear()} Aksara Kasih
        </div>
      </div>
    </footer>
  );
}
