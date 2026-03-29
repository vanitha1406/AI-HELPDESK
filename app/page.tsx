'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [rollNumber, setRollNumber] = useState('');
  const [role, setRole] = useState('STUDENT'); // STUDENT, ADMIN, MASTER
  const [department, setDepartment] = useState('estate');
  const [adminKey, setAdminKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [realDepts, setRealDepts] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await fetch('/api/departments');
        if (res.ok) {
          const data = await res.json();
          setRealDepts(data);
        }
      } catch (e) {
        console.error('Failed to fetch departments:', e);
      }
    };
    fetchDepts();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (role !== 'STUDENT' && adminKey !== 'admin123') {
        setError('UNAUTHORIZED: Invalid Administrative Security Key');
        setIsLoading(false);
        return;
      }

      if (role === 'STUDENT' && !rollNumber.toUpperCase().includes('7R')) {
        setError('UNAUTHORIZED: Valid CMRTC Roll Number (containing 7R) required.');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('user_roll', rollNumber || 'ADMIN_USER');
      localStorage.setItem('user_role', role === 'MASTER' ? 'SUPER_ADMIN' : role);
      
      if (role === 'STUDENT') {
        router.push('/student');
      } else if (role === 'MASTER') {
        router.push('/admin/dashboard');
      } else {
        localStorage.setItem('admin_dept', department);
        router.push(`/department/${department}`);
      }
    } catch (err) {
      console.error(err);
      setError('Internal Authentication Gateway Error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '85vh' }}>
      <div className="glass-panel animate-scale-in" style={{ padding: '3.5rem', width: '100%', maxWidth: '600px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '5px', background: 'linear-gradient(to right, var(--primary), var(--accent))' }} />
        
        <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <img src="/logo.png" alt="CMRTC Logo" className="animate-float" style={{ height: '110px', width: 'auto', marginBottom: '2rem' }} />
          <h1 style={{ marginBottom: '0.75rem', fontSize: '2.75rem', letterSpacing: '-0.06em' }}>
            System <span style={{ color: 'var(--primary)' }}>Access</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: 500 }}>
            CMR Technical Campus Resolution Portal
          </p>
        </header>

        {error && (
          <div className="animate-fade-in" style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger-glow)', borderRadius: 'var(--radius-sm)', color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '2rem', textAlign: 'center' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', padding: '0.4rem', background: 'rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)' }}>
            <button 
              type="button"
              onClick={() => setRole('STUDENT')}
              style={{ 
                padding: '0.75rem 0.25rem', 
                borderRadius: 'var(--radius-sm)', 
                fontSize: '0.8rem', 
                fontWeight: 700,
                background: role === 'STUDENT' ? 'var(--primary)' : 'transparent',
                color: role === 'STUDENT' ? 'white' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              STUDENT
            </button>
            <button 
              type="button"
              onClick={() => setRole('ADMIN')}
              style={{ 
                padding: '0.75rem 0.25rem', 
                borderRadius: 'var(--radius-sm)', 
                fontSize: '0.8rem', 
                fontWeight: 700,
                background: role === 'ADMIN' ? 'var(--primary)' : 'transparent',
                color: role === 'ADMIN' ? 'white' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              UNIT ADMIN
            </button>
            <button 
              type="button"
              onClick={() => setRole('MASTER')}
              style={{ 
                padding: '0.75rem 0.25rem', 
                borderRadius: 'var(--radius-sm)', 
                fontSize: '0.8rem', 
                fontWeight: 700,
                background: role === 'MASTER' ? 'var(--accent)' : 'transparent',
                color: role === 'MASTER' ? 'white' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              SUPER ADMIN
            </button>
          </div>
          
          <div className="animate-fade-in">
            {role === 'STUDENT' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label htmlFor="rollNumber" style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    University Roll Number
                  </label>
                  <input
                    id="rollNumber"
                    type="text"
                    className="input-glass"
                    placeholder="e.g. 21H51A0501"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    required
                  />
                </div>
              </div>
            ) : role === 'ADMIN' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label htmlFor="department" style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Administrative Unit
                  </label>
                  <select 
                    id="department" 
                    className="input-glass" 
                    style={{ background: 'var(--glass-input-bg)' }}
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    {realDepts.length > 0 ? (
                      realDepts.map((d) => (
                        <option key={d.id} value={d.slug} style={{ background: '#000' }}>
                          {d.name}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="estate" style={{ background: '#000' }}>Estate & Facilities</option>
                        <option value="disciplinary" style={{ background: '#000' }}>Disciplinary Board</option>
                        <option value="hospital" style={{ background: '#000' }}>Medical Unit (SOS)</option>
                        <option value="transport" style={{ background: '#000' }}>Logistics Dept</option>
                        <option value="canteen" style={{ background: '#000' }}>Canteen Services</option>
                        <option value="placement" style={{ background: '#000' }}>Placement Office</option>
                        <option value="hostel" style={{ background: '#000' }}>Residential Life</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label htmlFor="adminKey" style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Administrative Security Key
                  </label>
                  <input
                    id="adminKey"
                    type="password"
                    className="input-glass"
                    placeholder="••••••••"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    required
                  />
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>* Default Key: admin123</p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label htmlFor="masterKey" style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Super Admin Master Key
                  </label>
                  <input
                    id="masterKey"
                    type="password"
                    className="input-glass"
                    placeholder="••••••••"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    required
                  />
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>* Master Access Key: admin123</p>
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem' }} disabled={isLoading}>
            {isLoading ? 'ESTABLISHING SECURE LINK...' : 'INITIATE SESSION'}
          </button>
        </form>
      </div>
    </div>
  );
}
