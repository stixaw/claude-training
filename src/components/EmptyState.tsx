export function EmptyState() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px 16px',
      }}
    >
      <p style={{ fontSize: '18px', color: '#9CA3AF' }}>No services monitored</p>
      <p style={{ fontSize: '14px', color: '#9CA3AF', marginTop: '8px' }}>
        Add a service above to get started
      </p>
    </div>
  );
}
