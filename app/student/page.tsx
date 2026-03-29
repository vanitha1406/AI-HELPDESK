'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentDashboard() {
  const [rollNumber, setRollNumber] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [userName, setUserName] = useState('');
  const [tickets, setTickets] = useState<any[]>([]);
  const [showPhoto, setShowPhoto] = useState(false);
  
  const router = useRouter();

  useEffect(() => {
    const roll = localStorage.getItem('user_roll');
    if (!roll) {
      router.push('/');
    } else {
      setRollNumber(roll);
      fetchTickets(roll);
      fetchUserName(roll);
    }
  }, [router]);

  const fetchUserName = async (roll: string) => {
    try {
      const res = await fetch(`/api/users/${roll}`);
      if (res.ok) {
        const data = await res.json();
        if (data.name) setUserName(data.name);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const textToCheck = (title + ' ' + description).toLowerCase();
    const photoRelated = ['canteen', 'food', 'hygiene', 'cockroach', 'hostel', 'room repair', 'mess'].some(kw => textToCheck.includes(kw));
    setShowPhoto(photoRelated);
  }, [title, description]);

  const fetchTickets = async (roll: string) => {
    try {
      const res = await fetch(`/api/tickets?rollNumber=${roll}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSOS = async () => {
    if (!confirm('PROTOCOL ALERT: Triggering Emergency SOS will immediately dispatch medical assistance. Proceed?')) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollNumber,
          title: 'EMERGENCY MEDICAL SOS',
          description: 'Immediate medical assistance requested via Campus Hospital Protocol.',
          isSOS: true
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        setMessage({ text: 'EMERGENCY RESPONSE TRIGGERED. Hospital alerted.', type: 'success' });
        fetchTickets(rollNumber);
      } else {
        setMessage({ text: data.error || 'SOS Protocol Link Failed', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'Critical Error Submitting SOS', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ text: '', type: '' });
    
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rollNumber, 
          title, 
          description, 
          isSOS: false,
          photoUrl: showPhoto ? photoUrl : undefined,
          location
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        setMessage({ text: `Protocol Initiated. Ticket routed to ${data.department}.`, type: 'success' });
        setTitle('');
        setDescription('');
        setPhotoUrl('');
        setLocation('');
        fetchTickets(rollNumber);
      } else {
        setMessage({ text: data.error || 'Submission Failure', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'Gateway Error', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  return (
    <div className="container animate-fade-in">
      {/* Header Section */}
      <div className="navbar" style={{ marginBottom: '3rem' }}>
        <div className="nav-brand">STUDENT <span style={{ color: 'var(--primary)' }}>PORTAL</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1rem', color: 'var(--text-main)', fontWeight: 800 }}>{userName || 'STUDENT'}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>ID: {rollNumber}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--success)', fontWeight: 700 }}>VERIFIED SESSION</div>
          </div>
          <button onClick={handleLogout} style={{ padding: '0.5rem 1rem', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '3rem' }}>
        <button 
          onClick={handleSOS} 
          disabled={isSubmitting}
          className="btn-danger"
          style={{ width: 'auto' }}
        >
          🚨 TRIGGER MEDICAL SOS
        </button>
      </div>

      {message.text && (
        <div className="animate-fade-in" style={{
          padding: '1.25rem', 
          borderRadius: 'var(--radius-md)', 
          marginBottom: '3rem',
          background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
          color: message.type === 'success' ? 'var(--success)' : 'var(--danger)',
          fontWeight: 600,
          textAlign: 'center'
        }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem' }}>
        
        {/* Raise Ticket Form */}
        <div className="glass-panel animate-slide-up stagger-1" style={{ padding: '3rem' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)' }} />
            Initiate Request
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-dim)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Subject</label>
              <input
                type="text"
                className="input-glass"
                placeholder="Briefly state the issue..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-dim)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Detailed Manifest</label>
              <textarea
                className="input-glass"
                style={{ minHeight: '200px', resize: 'none' }}
                placeholder="Describe the issue in detail. Intelligent routing will process your request."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-dim)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Incident Location (Optional)</label>
              <input
                type="text"
                className="input-glass"
                placeholder="Ex: Block 1, Room 204 or Canteen Area"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            
            {showPhoto && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', background: 'var(--glass-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--success)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                    Visual Documentation (URL)
                  </label>
                  <input
                    type="url"
                    className="input-glass"
                    placeholder="https://cloud.storage/evidence.jpg"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                  />
                </div>
              </div>
            )}
            
            <button type="submit" className="btn-primary" disabled={isSubmitting} style={{ width: '100%', marginTop: '1rem' }}>
              {isSubmitting ? 'PROCESSING...' : 'DISPATCH REQUEST'}
            </button>
          </form>
        </div>

        {/* Previous Tickets */}
        <div className="animate-slide-up stagger-2" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <h2 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent)' }} />
             Request History
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {tickets.length === 0 ? (
              <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-dim)', borderStyle: 'dashed' }}>
                No active resolution protocols found.
              </div>
            ) : (
              tickets.map((t: any, index: number) => (
                <div key={t.id} className="glass-card hover-lift animate-scale-in" style={{ padding: '2rem', animationDelay: `${0.3 + index * 0.1}s` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.2rem', margin: 0, fontWeight: 700 }}>
                      {t.isSOS && <span style={{ color: 'var(--danger)', marginRight: '0.75rem' }}>PROTOCOL 🚨</span>}
                      {t.title}
                    </h3>
                    <span className={`badge ${t.status === 'RESOLVED' ? 'badge-resolved' : 'badge-pending'}`}>
                      {t.status}
                    </span>
                  </div>
                  <div style={{ paddingBottom: '1rem', marginBottom: '1rem', borderBottom: '1px solid var(--surface-border)', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div>Resolved by Unit: <strong style={{ color: 'var(--primary)' }}>{t.department?.name || 'Processing...'}</strong></div>
                    {t.location && <div>Location: <strong style={{ color: 'var(--success)' }}>{t.location}</strong></div>}
                  </div>
                  <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', opacity: 0.9, lineHeight: '1.6' }}>
                    {t.description}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
