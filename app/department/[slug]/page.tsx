'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface Ticket {
  id: string;
  title: string;
  description: string;
  status: string;
  isSOS: boolean;
  createdAt: string;
  student: {
    rollNumber: string;
    name?: string;
  };
  macAddress?: string;
  photoUrl?: string;
  location?: string;
}

export default function DepartmentDashboard() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [deptName, setDeptName] = useState('Departmental Unit');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
    fetchDeptInfo();
  }, [slug]);

  const fetchDeptInfo = async () => {
    try {
      const res = await fetch('/api/departments');
      if (res.ok) {
        const data = await res.json();
        const dept = data.find((d: any) => d.slug === slug);
        if (dept) setDeptName(dept.name);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchTickets = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/tickets?deptSlug=${slug}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const markResolved = async (id: string) => {
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RESOLVED' })
      });
      if (res.ok) {
        setTickets(tickets.map((t: Ticket) => t.id === id ? { ...t, status: 'RESOLVED' } : t));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  return (
    <div className="container animate-fade-in">
      {/* Header Section */}
      <div className="navbar" style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
           <img src="/logo.png" alt="CMRTC Logo" style={{ height: '65px', width: 'auto' }} />
           <div>
              <div className="nav-brand" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{deptName}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>ADMINISTRATIVE COMMAND CENTER</div>
           </div>
        </div>
        
        <button onClick={handleLogout} className="glass-card" style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Secure Logout
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '3rem' }}>
        
        {/* Sidebar Statistics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
           <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '1rem', fontWeight: 700, textTransform: 'uppercase' }}>Incident Overview</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Total Reports</span>
                    <span style={{ fontWeight: 800 }}>{tickets.length}</span>
                 </div>
                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Active</span>
                    <span style={{ fontWeight: 800, color: 'var(--warning)' }}>{tickets.filter(t => t.status !== 'RESOLVED').length}</span>
                 </div>
                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Resolved</span>
                    <span style={{ fontWeight: 800, color: 'var(--success)' }}>{tickets.filter(t => t.status === 'RESOLVED').length}</span>
                 </div>
              </div>
           </div>
           
           <div className="glass-panel" style={{ padding: '1.5rem', border: '1px solid var(--danger-glow)', background: 'rgba(239, 68, 68, 0.05)' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--danger)', marginBottom: '0.5rem', fontWeight: 800 }}>CRITICAL SOS</div>
              <div style={{ fontSize: '2rem', fontWeight: 900 }}>{tickets.filter(t => t.isSOS && t.status !== 'RESOLVED').length}</div>
           </div>
        </div>

        {/* Incident Feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Operational Incident Feed</h2>
          
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-dim)', fontSize: '1.1rem' }}>Synchronizing data...</div>
          ) : tickets.length === 0 ? (
            <div className="glass-panel" style={{ padding: '5rem', textAlign: 'center', borderStyle: 'dashed' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
              <h3 style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>All Clear</h3>
              <p style={{ color: 'var(--text-muted)' }}>No pending incidents require your attention at this time.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {tickets.map((t: Ticket, index: number) => (
                <div 
                  key={t.id} 
                  className="glass-panel animate-scale-in hover-lift" 
                  style={{ 
                    padding: '2rem', 
                    animationDelay: `${index * 0.1}s`,
                    borderLeft: t.isSOS ? '6px solid var(--danger)' : '1px solid var(--surface-border)',
                    background: t.isSOS ? 'linear-gradient(90deg, rgba(239, 68, 68, 0.1), transparent)' : 'var(--surface)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                          <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{t.title}</h3>
                          {t.isSOS && <span className="badge badge-sos">CRITICAL EMERGENCY</span>}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                          REF: {t.id.slice(-8).toUpperCase()} • REPORTER: {t.student.name || t.student.rollNumber} ({t.student.rollNumber}) • {new Date(t.createdAt).toLocaleTimeString()}
                        </div>
                    </div>
                    
                    {t.status === 'PENDING' ? (
                      <button 
                        onClick={() => markResolved(t.id)}
                        className="btn-primary"
                        style={{ padding: '0.75rem 1.5rem', fontSize: '0.85rem' }}
                      >
                        RESOLVE INCIDENT
                      </button>
                    ) : (
                      <span className="badge badge-resolved">CLOSED</span>
                    )}
                  </div>
                  
                  <div style={{ 
                    background: 'var(--glass-bg)', 
                    padding: '1.5rem', 
                    borderRadius: 'var(--radius-sm)',
                    lineHeight: '1.7',
                    border: '1px solid var(--surface-border)',
                    fontSize: '1rem'
                  }}>
                    {t.description}
                    


                    {t.location && (
                      <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--success-glow)' }}>
                        <span style={{ fontSize: '1.2rem' }}>📍</span>
                        <span><strong style={{ color: 'var(--success)' }}>INCIDENT LOCATION:</strong> {t.location}</span>
                      </div>
                    )}
                    
                    {t.photoUrl && (
                      <div style={{ marginTop: '1.5rem' }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 700 }}>ATTACHED FORENSIC DOCUMENTATION</div>
                        <img 
                          src={t.photoUrl} 
                          alt="Incident Evidence" 
                          style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', filter: 'brightness(0.9)' }} 
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
