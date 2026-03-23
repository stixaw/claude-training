import { useState } from 'react';
import { useHealthMonitor } from './hooks/useHealthMonitor';
import { Header } from './components/Header';
import { ServiceCard } from './components/ServiceCard';
import { AddServiceModal } from './components/AddServiceModal';
import { HistoryPanel } from './components/HistoryPanel';
import './App.css';

export default function App() {
  const { services, history, addService, removeService, checkService, checkAll } = useHealthMonitor();
  const [showAdd, setShowAdd] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedService = services.find(s => s.id === selectedId) ?? null;

  return (
    <div className="app">
      <Header
        services={services}
        onCheckAll={checkAll}
        onAddService={() => setShowAdd(true)}
      />

      <main className="main">
        {services.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◉</div>
            <h2>No services yet</h2>
            <p>Add a service to start monitoring its health.</p>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              + Add your first service
            </button>
          </div>
        ) : (
          <div className="service-grid">
            {services.map(service => (
              <ServiceCard
                key={service.id}
                service={service}
                onSelect={id => setSelectedId(prev => prev === id ? null : id)}
                onRemove={removeService}
                onCheck={checkService}
              />
            ))}
          </div>
        )}
      </main>

      {selectedService && (
        <aside className="drawer">
          <HistoryPanel
            service={selectedService}
            history={history[selectedId!] ?? []}
            onClose={() => setSelectedId(null)}
          />
        </aside>
      )}

      {showAdd && (
        <AddServiceModal
          onAdd={addService}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}
