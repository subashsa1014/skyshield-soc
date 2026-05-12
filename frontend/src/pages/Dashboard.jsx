import React, { useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { api } from '../utils/api';
import SeveritySummary from '../components/SeveritySummary';
import AlertCard from '../components/AlertCard';
import IncidentPanel from '../components/IncidentPanel';
import EventFeed from '../components/EventFeed';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:4000';

function Dashboard() {
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAlerts = useCallback(async () => {
    const { response, data } = await api.getAlerts();
    if (response.ok) {
      setAlerts(data.alerts || []);
    }
  }, []);

  const fetchIncidents = useCallback(async () => {
    const { response, data } = await api.getIncidents();
    if (response.ok) {
      setIncidents(data.incidents || []);
    }
  }, []);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      await fetchAlerts();
      await fetchIncidents();
      setIsLoading(false);
    }
    fetchData();
    const socket = io(WS_URL, { transports: ['websocket', 'polling'] });

    socket.on('alert', (newAlert) => {
      setAlerts((prev) => [newAlert, ...prev]);
      setEvents((prev) => [
        { timestamp: new Date(), severity: newAlert.severity, message: newAlert.title },
        ...prev.slice(0, 49)
      ]);
    });

    socket.on('alert_updated', (updated) => {
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    });

    socket.on('incident', (newInc) => {
      setIncidents((prev) => [newInc, ...prev]);
    });

    socket.on('incident_updated', (updated) => {
      setIncidents((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    });

    socket.on('connect', () => {
      setEvents((prev) => [
        { timestamp: new Date(), severity: 'low', message: 'Connected to live feed' },
        ...prev.slice(0, 49)
      ]);
    });

    socket.on('disconnect', () => {
      setEvents((prev) => [
        { timestamp: new Date(), severity: 'high', message: 'Disconnected from live feed' },
        ...prev.slice(0, 49)
      ]);
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchAlerts, fetchIncidents]);

  if (isLoading) {
    return (
      <main className="MAIN_CONTENT">
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          Loading SkyShield SOC...
        </div>
      </main>
    );
  }

  return (
    <main className="MAIN_CONTENT">
      <div className="SECTION_HEADER">
        <h2 className="TITLE_TEXT cyan-glow">SOC Dashboard</h2>
      </div>
      <SeveritySummary alerts={alerts} />
      <div className="DASHBOARD_COLUMNS">
        <div className="DASHBOARD_LEFT">
          <div className="ALERT_LIST">
            {alerts.slice(0, 5).map((alert) => (
              <AlertCard key={alert.id} alert={alert} onUpdate={fetchAlerts} />
            ))}
            {alerts.length === 0 && (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                No alerts yet. The detector will generate simulated events shortly.
              </div>
            )}
          </div>
        </div>
        <div className="DASHBOARD_RIGHT">
          <IncidentPanel incidents={incidents} onCreate={fetchIncidents} />
          <EventFeed events={events} />
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
