export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  copied,
  onCopy,
  onCancel
}) {
  const statusColors = {
    booked: 'blue',
    'in-transit': 'orange',
    'out-for-delivery': 'purple',
    delivered: 'green',
    cancelled: 'grey'
  };
  const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
  const currentStep = status === 'cancelled' ? -1 : flow.indexOf(status);

  return (
    <article className="parcel-card">
      <div className="parcel-card-head">
        <div className="parcel-tracking-info">
          <span className="parcel-label">TRACKING ID</span>
          <div className="parcel-tracking-value">
            <strong>{trackingId}</strong>
            <button
              type="button"
              className="tracking-copy-button"
              aria-label={`${copied ? 'Copied' : 'Copy'} tracking ID ${trackingId}`}
              onClick={() => onCopy(trackingId)}
            >
              {copied ? 'Copied' : 'Copy ID'}
            </button>
          </div>
        </div>
        <span className={`status-pill ${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      <div className="parcel-details">
        <p><span>Destination</span><b>{destinationCity}</b></p>
        <p><span>Weight</span><b>{weightKg} kg</b></p>
        <p><span>Service</span><b>{serviceType}</b></p>
        <p><span>Charge</span><b>₹{charge}</b></p>
      </div>
      {status !== 'cancelled' && (
        <div className="progress-track" aria-label={`Parcel status: ${status}`}>
          {flow.map((step, index) => (
            <span key={step} className={index <= currentStep ? 'complete' : ''}>
              <i>{index <= currentStep ? '✓' : index + 1}</i>
              <em>{step === 'out-for-delivery' ? 'Out for delivery' : step}</em>
            </span>
          ))}
        </div>
      )}
      {status === 'booked' && (
        <button type="button" className="cancel-button" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
