export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const statusColors = {
    booked: 'blue',
    'in-transit': 'orange',
    'out-for-delivery': 'purple',
    delivered: 'green',
    cancelled: 'grey'
  };

  return (
    <article className="parcel-card">
      <div className="parcel-card-head">
        <strong>{trackingId}</strong>
        <span className={`status-pill ${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      <p><span>Destination</span><b>{destinationCity}</b></p>
      <p><span>Weight</span><b>{weightKg} kg</b></p>
      <p><span>Service</span><b>{serviceType}</b></p>
      <p><span>Charge</span><b>₹{charge}</b></p>
      {status === 'booked' && (
        <button type="button" className="cancel-button" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
