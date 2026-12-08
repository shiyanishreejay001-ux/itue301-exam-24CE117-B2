import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function HubOperations() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    async function loadHubs() {
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load hubs');
        setHubs(data.hubs);
      } catch (requestError) {
        setError(requestError instanceof TypeError ? 'Cannot reach the API.' : requestError.message);
      } finally {
        setLoading(false);
      }
    }
    loadHubs();
  }, []);

  async function toggleHub(hub) {
    setUpdatingId(hub._id);
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/v1/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update hub');
      setHubs(current => current.map(item => item._id === hub._id ? data.hub : item));
    } catch (requestError) {
      setError(requestError instanceof TypeError ? 'Cannot reach the API.' : requestError.message);
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <section className="operations-card hub-operations">
      <div className="operations-heading">
        <div><span className="eyebrow">Service network</span><h2>Hub operations</h2></div>
        <span className="record-count">{hubs.filter(hub => hub.isOperational).length} active</span>
      </div>
      {error && <p className="error"><span>!</span>{error}</p>}
      {loading ? <div className="operations-loading">Loading hubs...</div> : (
        <div className="hub-list">
          {hubs.map(hub => (
            <article className="hub-row" key={hub._id}>
              <span className={`hub-indicator ${hub.isOperational ? 'online' : ''}`}></span>
              <div><strong>{hub.name}</strong><small>{hub.city} · {hub.pincode}</small></div>
              <span className={`hub-state ${hub.isOperational ? 'online' : ''}`}>{hub.isOperational ? 'Operational' : 'Offline'}</span>
              <button className="hub-toggle" type="button" disabled={updatingId === hub._id} onClick={() => toggleHub(hub)}>
                {updatingId === hub._id ? 'Saving...' : hub.isOperational ? 'Set offline' : 'Set online'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
