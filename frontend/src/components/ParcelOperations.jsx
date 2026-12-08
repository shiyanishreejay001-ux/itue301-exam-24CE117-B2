import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUS_LABELS = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

export default function ParcelOperations({ readOnly = false }) {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    async function loadParcels() {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load parcels');
        setParcels(data.parcels);
      } catch (requestError) {
        setError(requestError instanceof TypeError
          ? 'Cannot reach the API. Check that the backend is running.'
          : requestError.message);
      } finally {
        setLoading(false);
      }
    }
    loadParcels();
  }, [token]);

  async function advanceStatus(parcel) {
    const nextIndex = FLOW.indexOf(parcel.status) + 1;
    const nextStatus = FLOW[nextIndex];
    if (!nextStatus) return;

    setUpdatingId(parcel._id);
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update parcel');
      setParcels(current => current.map(item => item._id === parcel._id
        ? { ...item, ...data.parcel, customerId: item.customerId, originHubId: item.originHubId }
        : item));
    } catch (requestError) {
      setError(requestError instanceof TypeError
        ? 'Cannot reach the API. Check that the backend is running.'
        : requestError.message);
    } finally {
      setUpdatingId('');
    }
  }

  const counts = useMemo(() => ({
    active: parcels.filter(parcel => !['delivered', 'cancelled'].includes(parcel.status)).length,
    booked: parcels.filter(parcel => parcel.status === 'booked').length,
    moving: parcels.filter(parcel => ['in-transit', 'out-for-delivery'].includes(parcel.status)).length,
    delivered: parcels.filter(parcel => parcel.status === 'delivered').length
  }), [parcels]);

  const visibleParcels = parcels.filter(parcel => {
    const matchesStatus = filter === 'All' || parcel.status === filter;
    const text = `${parcel.trackingId} ${parcel.destinationCity} ${parcel.customerId?.name || ''}`.toLowerCase();
    return matchesStatus && text.includes(search.toLowerCase());
  });

  return (
    <section className="operations-section">
      <div className="operations-stats">
        <article className="operation-stat"><span className="stat-icon orange">↗</span><div><small>Active parcels</small><strong>{counts.active}</strong></div></article>
        <article className="operation-stat"><span className="stat-icon blue">▣</span><div><small>Awaiting pickup</small><strong>{counts.booked}</strong></div></article>
        <article className="operation-stat"><span className="stat-icon purple">⇢</span><div><small>In progress</small><strong>{counts.moving}</strong></div></article>
        <article className="operation-stat"><span className="stat-icon green">✓</span><div><small>Delivered</small><strong>{counts.delivered}</strong></div></article>
      </div>

      <div className="operations-card">
        <div className="operations-heading">
          <div><span className="eyebrow">{readOnly ? 'Network activity' : 'Live delivery queue'}</span><h2>{readOnly ? 'All parcels' : 'Parcel updates'}</h2></div>
          <span className="record-count">{parcels.length} total</span>
        </div>
        <div className="operations-filters">
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tracking ID, city or customer" aria-label="Search parcels" />
          <select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filter parcels by status">
            {['All', ...FLOW, 'cancelled'].map(status => (
              <option key={status} value={status}>{status === 'All' ? 'All statuses' : STATUS_LABELS[status]}</option>
            ))}
          </select>
        </div>
        {error && <p className="error"><span>!</span>{error}</p>}
        {loading ? <div className="operations-loading">Loading parcel activity...</div> : (
          <div className="operations-list">
            {visibleParcels.map(parcel => {
              const statusIndex = FLOW.indexOf(parcel.status);
              const nextStatus = statusIndex >= 0 ? FLOW[statusIndex + 1] : null;
              return (
                <article className="operation-row" key={parcel._id}>
                  <div className="operation-id"><span className="parcel-label">TRACKING ID</span><strong>{parcel.trackingId}</strong></div>
                  <div className="operation-destination"><small>DELIVERING TO</small><strong>{parcel.destinationCity}</strong></div>
                  <div className="operation-customer"><small>CUSTOMER</small><strong>{parcel.customerId?.name || 'Customer'}</strong></div>
                  <span className={`status-pill ${parcel.status === 'booked' ? 'blue' : parcel.status === 'in-transit' ? 'orange' : parcel.status === 'out-for-delivery' ? 'purple' : parcel.status === 'delivered' ? 'green' : 'grey'}`}>
                    {STATUS_LABELS[parcel.status] || parcel.status}
                  </span>
                  {!readOnly && nextStatus && (
                    <button className="advance-button" type="button" disabled={updatingId === parcel._id} onClick={() => advanceStatus(parcel)}>
                      {updatingId === parcel._id ? 'Saving...' : `Mark ${STATUS_LABELS[nextStatus]} →`}
                    </button>
                  )}
                  {!readOnly && !nextStatus && <span className="finished-label">Complete</span>}
                </article>
              );
            })}
            {!visibleParcels.length && <div className="empty-operations">{parcels.length ? 'No parcels match these filters.' : 'No parcels to show yet.'}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
