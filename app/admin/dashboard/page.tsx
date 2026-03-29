'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SuperAdminDashboard() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('user_role');
    if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
       // Minimal security check for demo
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [ticketsRes, deptsRes] = await Promise.all([
        fetch('/api/tickets?all=true'),
        fetch('/api/departments')
      ]);

      if (ticketsRes.ok && deptsRes.ok) {
        const [ticketsData, deptsData] = await Promise.all([
          ticketsRes.json(),
          deptsRes.json()
        ]);
        setTickets(ticketsData);
        setDepartments(deptsData);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const updateTicket = async (ticketId: string, payload: any) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, performedBy: 'ADMIN' })
      });
      if (res.ok) {
        fetchData(); // Refresh feed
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
      <div className="navbar" style={{ marginBottom: '3rem' }}>
        <div className="nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <img src="/logo.png" alt="CMRTC Logo" style={{ height: '55px', width: 'auto' }} />
          <div>SUPER <span style={{ color: 'var(--primary)' }}>ADMIN</span></div>
        </div>
        <button onClick={handleLogout} className="glass-card" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
          Logout
        </button>
      </div>

      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Master Resolution Feed</h1>
        <p style={{ color: 'var(--text-muted)' }}>Oversee all campus incidents, manage SLAs, and override system protocols.</p>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-dim)' }}>Synchronizing Global Feed...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {tickets.map((t: any, index: number) => (
            <div 
              key={t.id} 
              className="glass-panel animate-slide-up hover-lift" 
              style={{ 
                padding: '2rem', 
                animationDelay: `${index * 0.1}s`,
                borderLeft: t.isSOS || t.status === 'ESCALATED' ? '6px solid var(--danger)' : '1px solid var(--surface-border)',
                background: t.status === 'ESCALATED' ? 'rgba(239, 68, 68, 0.05)' : 'var(--surface)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{t.title}</h3>
                    <span className={`badge ${
                      t.status === 'RESOLVED' || t.status === 'SOLVED' ? 'badge-resolved' : 
                      t.status === 'ESCALATED' ? 'badge-escalated' : 
                      'badge-pending'
                    }`}>
                      {t.status}
                    </span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700 }} className={`priority-${t.priority.toLowerCase()}`}>
                      PRESTIGE: {t.priority}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                    REPORTER: {t.student.name || t.student.rollNumber} ({t.student.rollNumber}) • {new Date(t.createdAt).toLocaleString()}
                  </div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                      Operational Unit
                    </label>
                    <select 
                      value={t.deptId}
                      onChange={(e) => updateTicket(t.id, { deptId: e.target.value })}
                      className="input-glass"
                      style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', width: '180px', background: 'var(--glass-input-bg)' }}
                    >
                      {departments.map((d: any) => (
                        <option key={d.id} value={d.id} style={{ background: '#000' }}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                      Priority Logic
                    </label>
                    <select 
                      value={t.priority}
                      onChange={(e) => updateTicket(t.id, { priority: e.target.value, reason: 'Manual Admin Override' })}
                      disabled={t.isSOS}
                      className="input-glass"
                      style={{ 
                        fontSize: '0.8rem', 
                        padding: '0.4rem 0.8rem', 
                        width: '140px', 
                        background: 'var(--glass-input-bg)',
                        opacity: t.isSOS ? 0.5 : 1,
                        cursor: t.isSOS ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p => (
                        <option key={p} value={p} style={{ background: '#000' }}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div style={{ 
                padding: '1.5rem', 
                background: 'var(--glass-bg)', 
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--surface-border)',
                lineHeight: '1.7'
              }}>
                <div style={{ marginBottom: '1.5rem' }}>{t.description}</div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--surface-border)' }}>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', fontSize: '0.85rem' }}>
                      {t.location && <div><strong style={{ color: 'var(--success)' }}>LOCATION:</strong> {t.location}</div>}
                      {t.deadline && (
                        <div>
                          <strong style={{ color: new Date() > new Date(t.deadline) ? 'var(--danger)' : 'var(--primary)' }}>
                            DEADLINE:
                          </strong> {new Date(t.deadline).toLocaleString()}
                        </div>
                      )}
                      <div><strong style={{ color: 'var(--accent)' }}>SLA STATUS:</strong> {new Date() > new Date(t.deadline) ? 'BREACHED' : 'COMPLIANT'}</div>
                   </div>

                   <div style={{ display: 'flex', gap: '1rem' }}>
                      {!['SOLVED', 'RESOLVED'].includes(t.status) && (
                        <button 
                          onClick={() => updateTicket(t.id, { extendHours: 2, reason: 'Complex resolution required' })}
                          className="glass-card"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', color: 'var(--primary)' }}
                        >
                          +2H SLA EXTENSION
                        </button>
                      )}
                      {(t.status === 'ESCALATED' || t.isSOS) && !['SOLVED', 'RESOLVED'].includes(t.status) && (
                        <button 
                          onClick={() => updateTicket(t.id, { status: 'SOLVED', reason: 'Resolved by Admin' })}
                          className="glass-card"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', color: 'var(--success)', fontWeight: 700 }}
                        >
                          MARK SOLVED
                        </button>
                      )}
                   </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
