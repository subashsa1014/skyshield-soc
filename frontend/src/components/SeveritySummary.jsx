import React, { useMemo } from 'react';

function SeveritySummary({ alerts }) {
  const counts = useMemo(() => {
    const count = { low: 0, medium: 0, high: 0, critical: 0 };
    alerts.forEach((a) => {
      const sev = a.severity || 'medium';
      if (count.hasOwnProperty(sev)) {
        count[sev]++;
      }
    });
    return count;
  }, [alerts]);

  return (
    <div className="SEVERITY_SUMMARY">
      <div className="SEVERITY_CARD SEV_LOW">
        <span className="SEVERITY_COUNT SEVERITY_LOW">{counts.low}</span>
        <div className="SEVERITY_LABEL">Low Severity</div>
      </div>
      <div className="SEVERITY_CARD SEV_MEDIUM">
        <span className="SEVERITY_COUNT SEVERITY_MEDIUM">{counts.medium}</span>
        <div className="SEVERITY_LABEL">Medium Severity</div>
      </div>
      <div className="SEVERITY_CARD SEV_HIGH">
        <span className="SEVERITY_COUNT SEVERITY_HIGH">{counts.high}</span>
        <div className="SEVERITY_LABEL">High Severity</div>
      </div>
      <div className="SEVERITY_CARD SEV_CRITICAL">
        <span className="SEVERITY_COUNT SEVERITY_CRITICAL">{counts.critical}</span>
        <div className="SEVERITY_LABEL">Critical</div>
      </div>
    </div>
  );
}

export default SeveritySummary;
