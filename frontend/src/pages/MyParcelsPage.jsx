import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!response.ok) throw new Error('Unable to load');
        const data = await response.json();
        setParcels(data.parcels);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token, logout, navigate]);

  async function onCancel(trackingId) {
    const parcel = parcels.find(item => item.trackingId === trackingId);
    if (!parcel) return;
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setParcels(current => current.map(item => item._id === parcel._id ? data.parcel : item));
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = filter === 'All' ? parcels : parcels.filter(parcel => parcel.status === filter);

  return (
    <section>
      <div className="page-heading">
        <div><span className="eyebrow">Shipment overview</span><h1>My Parcels</h1></div>
        <label className="filter-control">Status
          <select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filter parcels by status">
            {['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map(option =>
              <option key={option} value={option}>{option}</option>
            )}
          </select>
        </label>
      </div>
      {loading && <div className="loading">Loading parcels...</div>}
      {error && <p className="error">{error}</p>}
      {!loading && filtered.length === 0 && <p>No parcels match this filter.</p>}
      <div className="parcel-grid">
        {filtered.map(parcel => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={onCancel}
          />
        ))}
      </div>
    </section>
  );
}
