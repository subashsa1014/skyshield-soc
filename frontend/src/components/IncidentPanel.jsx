import React, { useState } from 'react';
import { api } from '../utils/api';

const severityColors = {
  low: 'rgba(0, 217, 255, 0.2)',
  medium: 'rgba(255, 204, 0, 0.2)',
  high: 'rgba(255, 149, 0, 0.2)',
  critical: 'rgba(255, 68, 68, 0.2)'
};

const statusColors = {
  open: '#00d9ff',
  investigating: '#ffcc00',
  contained: '#ff9500',
  resolved: '#00ff88'
};

function IncidentPanel({ incidents, onCreate }) {
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const { response } = await api.createIncident({ title, severity, description });
    if (response.ok) {
      setIsCreating(false);
      setTitle('');
      setSeverity('medium');
      setDescription('');
      onCreate();
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString();
  };

  return (
    <div className="INCIDENT_LIST">
      <div className="SECTION_HEADER">
        <h3 className="TITLE_TEXT" style={{ fontSize: '16px' }}>Incident Panel</h3>
        <button className="BTNN_OUTLINE" onClick={() => setIsCreating(!isCreating)}>
          {isCreating ? 'Cancel' : '+ New Incident'}
        </button>
      </div>
      {isCreating && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '12px' }}>
          <input
            className="FORM_INPUT"
            style={{ marginBottom: '8px' }}
            placeholder="Incident title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <select
            className="FORM_INPUT"
            style={{ marginBottom: '8px' }}
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          <textarea
            className="FORM_INPUT"
            style={{ marginBottom: '8px', resize: 'vertical', minHeight: '60px' }}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit" className="BTNN_PRIMARY">Create Incident</button>
        </form>
      )}
      {incidents.slice(0, 5).map((inc) => (
        <div
          key={inc.id}
          className="INCIDENT_ITEM"
          style={{ backgroundColor: severityColors[inc.severity] || 'transparent' }}
        >
          <div className="INCIDENT_TITLE">{inc.title}</div>
          <div className="INCIDENT_DESC">{inc.description}</div>
          <div className="INCIDENT_META">
            <span className="INCIDENT_STATUS" style={{ color: statusColors[inc.status] }}>
              {inc.status}
            </span>
            <span className="INCIDENT_SEV" style={{ backgroundColor: severityColors[inc.severity] }}>
              {inc.severity}
            </span>
            <span>{formatDate(inc.created_at)}</span>
          </div>
        </div>
      ))}
      {incidents.length === 0 && !isCreating && (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
          No incidents. Create one to track response.
        </div>
      )}
    </div>
  );
}

export default IncidentPanel;
