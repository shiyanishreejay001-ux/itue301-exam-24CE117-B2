import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  const [query, setQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [copiedTrackingId, setCopiedTrackingId] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) {
          if (active) {
            logout();
            navigate('/');
          }
          return;
        }
        if (!response.ok) throw new Error('Unable to load');
        const data = await response.json();
        if (active) {
          setParcels(data.parcels);
          setError('');
        }
      } catch {
        if (active) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [token, logout, navigate, refreshKey]);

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

  async function onCopyTrackingId(trackingId) {
    try {
      await navigator.clipboard.writeText(trackingId);
      setCopiedTrackingId(trackingId);
      setError('');
    } catch {
      setError('Unable to copy the tracking ID. Please select and copy it manually.');
    }
  }

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = parcels.filter(parcel => {
    const matchesStatus = filter === 'All' || parcel.status === filter;
    const matchesQuery = !normalizedQuery
      || `${parcel.trackingId} ${parcel.destinationCity}`.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });
  const hasActiveFilters = filter !== 'All' || normalizedQuery.length > 0;

  function clearFilters() {
    setQuery('');
    setFilter('All');
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Shipment overview</span>
          <h1>My Parcels</h1>
          <p className="page-subtitle">Search your shipments and check their latest progress.</p>
        </div>
        <button
          type="button"
          className="refresh-button"
          onClick={() => {
            setError('');
            setLoading(true);
            setRefreshKey(key => key + 1);
          }}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : '↻ Refresh'}
        </button>
      </div>
      <div className="parcel-toolbar">
        <label className="parcel-search-control">Search shipments
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Tracking ID or destination"
            aria-label="Search shipments by tracking ID or destination"
          />
        </label>
        <label className="filter-control">Status
          <select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filter parcels by status">
            {['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map(option =>
              <option key={option} value={option}>{option}</option>
            )}
          </select>
        </label>
        <div className="parcel-toolbar-footer">
          <span className="parcel-result-count" aria-live="polite">
            Showing <strong>{filtered.length}</strong> of {parcels.length} shipments
          </span>
          {hasActiveFilters && (
            <button type="button" className="clear-filters-button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>
      {loading && <div className="loading">Loading parcels...</div>}
      {error && <p className="error">{error}</p>}
      {!loading && filtered.length === 0 && (
        parcels.length === 0 ? (
          <div className="empty-parcels">
            <span className="empty-parcels-icon">□</span>
            <h2>No shipments yet</h2>
            <p>Your booked parcels and their progress will appear here.</p>
            <Link className="empty-parcels-action" to="/book">Book your first parcel</Link>
          </div>
        ) : (
          <div className="empty-parcels">
            <span className="empty-parcels-icon">⌕</span>
            <h2>No matching shipments</h2>
            <p>Try a different tracking ID, destination, or status.</p>
            <button type="button" className="empty-parcels-action" onClick={clearFilters}>Clear search and filters</button>
          </div>
        )
      )}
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
            copied={copiedTrackingId === parcel.trackingId}
            onCopy={onCopyTrackingId}
            onCancel={onCancel}
          />
        ))}
      </div>
    </section>
  );
}
