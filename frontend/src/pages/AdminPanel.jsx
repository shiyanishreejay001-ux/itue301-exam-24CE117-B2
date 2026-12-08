import ParcelOperations from '../components/ParcelOperations';
import HubOperations from '../components/HubOperations';
import { useAuth } from '../context/AuthContext';

export default function AdminPanel() {
  const { customer } = useAuth();

  return (
    <section className="admin-dashboard">
      <div className="agent-welcome admin-welcome">
        <div>
          <span className="eyebrow">SwiftParcel control center</span>
          <h1>Welcome, {customer?.name?.split(' ')[1] || 'Admin'}</h1>
          <p>Monitor parcels across the network and manage hub availability.</p>
        </div>
        <div className="agent-emblem" aria-hidden="true">SP</div>
      </div>
      <HubOperations />
      <ParcelOperations readOnly />
    </section>
  );
}
