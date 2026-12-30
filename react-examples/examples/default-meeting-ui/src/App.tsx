import { useState } from 'react';
import { RtkMeeting } from '@cloudflare/realtimekit-react-ui';
import { useRealtimeKitClient } from '@cloudflare/realtimekit-react';

function App() {
  const [meeting, initMeeting] = useRealtimeKitClient();
  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const isTutorPortal = window.location.hostname.startsWith('host.');
  const pathRoom = window.location.pathname.replace(/^\/+|\/+$/g, '') || 'default';

  const handleEnter = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/enter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password, roomKey: pathRoom }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');

      await initMeeting({ authToken: data.authToken });
      setJoined(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const copyStudentLink = () => {
    const baseStudent = window.location.origin.replace('//host.', '//std.');
    const studentUrl = pathRoom === 'default' ? baseStudent : `${baseStudent}/${pathRoom}`;
    navigator.clipboard.writeText(studentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (joined && meeting) {
    return (
      <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
        {isTutorPortal && (
          <button
            onClick={copyStudentLink}
            style={{
              position: 'fixed',
              top: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 9999,
              padding: '6px 14px',
              borderRadius: 8,
              border: 'none',
              background: copied ? '#16a34a' : '#2563eb',
              color: '#fff',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
          >
            {copied ? 'Copied Student Link!' : `Copy Student Link (${pathRoom})`}
          </button>
        )}
        <RtkMeeting meeting={meeting} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#f8fafc', fontFamily: 'system-ui, sans-serif', padding: 16 }}>
      <form onSubmit={handleEnter} style={{ background: '#1e293b', padding: 28, borderRadius: 12, width: '100%', maxWidth: 380, boxShadow: '0 10px 25px rgba(0,0,0,0.4)' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 22 }}>
          {isTutorPortal ? `Mathsmaniac Host (${pathRoom})` : `Join Mathsmaniac (${pathRoom})`}
        </h2>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: '#94a3b8' }}>
          {isTutorPortal ? 'Enter your name and tutor password to start class.' : 'Enter your name to join the live session.'}
        </p>

        <input
          required
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', padding: 10, marginBottom: 12, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff', fontSize: 15 }}
        />

        {isTutorPortal && (
          <input
            required
            type="password"
            placeholder="Tutor Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', boxSizing: 'border-box', padding: 10, marginBottom: 16, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff', fontSize: 15 }}
          />
        )}

        {error && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 12 }}>{error}</div>}

        <button
          disabled={loading}
          type="submit"
          style={{ width: '100%', padding: 12, borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
        >
          {loading ? 'Connecting...' : isTutorPortal ? 'Enter as Host' : 'Join Class'}
        </button>
      </form>
    </div>
  );
}

export default App;
