import ParcelOperations from '../components/ParcelOperations';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { customer } = useAuth();

  return (
    <section className="agent-dashboard">
      <div className="agent-welcome">
        <div>
          <span className="eyebrow">SwiftParcel operations</span>
          <h1>Good day, {customer?.name?.split(' ')[1] || 'Agent'}</h1>
          <p>Manage deliveries and move every parcel forward.</p>
        </div>
        <div className="agent-emblem" aria-hidden="true">SP</div>
      </div>
      <ParcelOperations />
    </section>
  );
}
