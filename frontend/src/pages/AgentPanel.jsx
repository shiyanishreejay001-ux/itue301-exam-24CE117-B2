export default function AgentPanel() {
  return (
    <section className="agent-dashboard">
      <div className="agent-welcome">
        <div>
          <span className="eyebrow">SwiftParcel operations</span>
          <h1>Agent workspace</h1>
          <p>Welcome back. Your delivery tools are ready.</p>
        </div>
        <div className="agent-emblem" aria-hidden="true">SP</div>
      </div>
      <div className="agent-placeholder">
        <span className="agent-placeholder-icon" aria-hidden="true">↗</span>
        <div>
          <h2>Parcel status updates</h2>
          <p>Assigned parcel updates will appear here when available.</p>
        </div>
        <span className="coming-soon">READY</span>
      </div>
    </section>
  );
}
