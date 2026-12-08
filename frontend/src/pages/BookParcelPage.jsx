import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/v1/hubs`)
      .then(response => response.json())
      .then(data => setHubs((data.hubs || []).filter(hub => hub.isOperational)))
      .catch(() => setError('Unable to load hubs.'));
  }, []);

  const weight = Number(weightKg) || 0;
  const estimate = Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1));

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(`Parcel booked successfully. Tracking ID: ${data.parcel.trackingId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="booking-layout">
      <div className="booking-form-card">
        <div className="section-heading">
          <div><span className="eyebrow">New shipment</span><h1>Book a Parcel</h1></div>
          <span className="step-badge">Step 1 of 1</span>
        </div>
        <form onSubmit={submit}>
        <label>Origin hub
          <select value={originHubId} onChange={event => setOriginHubId(event.target.value)} required>
            <option value="">Select a hub</option>
            {hubs.map(hub => <option key={hub._id} value={hub._id}>{hub.name} - {hub.city}</option>)}
          </select>
        </label>
        <label>Destination city
          <input value={destinationCity} onChange={event => setDestinationCity(event.target.value)} required />
        </label>
        <label>Weight (kg)
          <input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={event => setWeightKg(event.target.value)} required />
        </label>
        <label>Service type
          <select value={serviceType} onChange={event => setServiceType(event.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <div className="estimate"><span>Estimated charge</span><strong>₹{estimate}</strong></div>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button className="primary-button" type="submit" disabled={submitting || !originHubId || !destinationCity || !weightKg}>
          {submitting ? <><span className="spinner"></span> Booking...</> : 'Confirm booking →'}
        </button>
        </form>
      </div>
      <aside className="booking-summary">
        <span className="eyebrow">Shipment summary</span>
        <div className="summary-route">
          <span className="summary-dot"></span>
          <div><small>FROM</small><strong>{hubs.find(hub => hub._id === originHubId)?.city || 'Select origin hub'}</strong></div>
        </div>
        <div className="summary-route">
          <span className="summary-dot destination"></span>
          <div><small>TO</small><strong>{destinationCity || 'Enter destination'}</strong></div>
        </div>
        <div className="summary-grid">
          <div><small>WEIGHT</small><strong>{weightKg ? `${weightKg} kg` : '—'}</strong></div>
          <div><small>SERVICE</small><strong>{serviceType === 'express' ? 'Express' : 'Standard'}</strong></div>
        </div>
        <div className="summary-total"><span>Total</span><strong>₹{estimate}</strong></div>
      </aside>
    </section>
  );
}
