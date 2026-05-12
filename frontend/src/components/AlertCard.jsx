import React, { useState } from 'react';
import { api } from '../utils/api';

const severityClasses = {
  low: 'SEVERITY_LOW_BDGE',
  medium: 'SEVERITY_MEDIUM_BDGE',
  high: 'SEVERITY_HIGH_BDGE',
  critical: 'SEVERITY_CRITICAL_BDGE'
};

function AlertCard({ alert, onUpdate }) {
  const [status, setStatus] = useState(alert.status || 'new');

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    const { response } = await api.updateAlert(alert.id, newStatus);
    if (response.ok) {
      onUpdate();
    } else {
      setStatus(alert.status || 'new');
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleString();
  };

  return (
    <div className={`ALERT_ITEM SEV_${alert.severity.toUpperCase()}`}>
      <div className="ALERT_HEADER">
        <span className="ALERT_TITLE">{alert.title}</span>
        <span className={`ALERT_BADGE ${severityClasses[alert.severity]}`}>
          {alert.severity}
        </span>
      </div>
      <div className="ALERT_DESC">{alert.description}</div>
      <div className="ALERT_META">
        <span>Cat: {alert.category || 'N/A'}</span>
        <span>Src: {alert.source_ip || 'N/A'}</span>
        <span>Dst: {alert.destination_ip || 'N/A'}</span>
        <span>{formatDate(alert.created_at)}</span>
        <select className="ALERT_STATUS_SELECT" value={status} onChange={handleStatusChange}>
          <option value="new">New</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
          <option value="false_positive">False Positive</option>
        </select>
      </div>
    </div>
  );
}

export default AlertCard;
