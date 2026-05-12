import fetch from 'node-fetch';
import { generateEvent } from './events.js';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
const EMIT_INTERVAL_MS = 5000;
const EVENT_BATCH_SIZE = 1;

async function sendAlert(event) {
  try {
    const response = await fetch(`${BACKEND_URL}/alerts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(event)
    });

    const data = await response.json();

    if (response.ok) {
      console.log(`[Detector] Alert sent: ${event.title} [${event.severity}] from ${event.source_ip}`);
    } else {
      console.error(`[Detector] Failed to send alert: ${data.error || response.statusText}`);
    }
  } catch (err) {
    console.error('[Detector] Network error:', err.message);
  }
}

function startDetector() {
  console.log('[Detector] SkyShield Event Detector started');
  console.log(`[Detector] Backend URL: ${BACKEND_URL}`);
  console.log(`[Detector] Emitting alerts every ${EMIT_INTERVAL_MS / 1000} seconds`);

  const sendBatch = async () => {
    console.log('[Detector] Generating simulated security events...');
    for (let i = 0; i < EVENT_BATCH_SIZE; i++) {
      const event = generateEvent();
      await sendAlert(event);
    }
  };

  setInterval(sendBatch, EMIT_INTERVAL_MS);

  sendBatch();
}

startDetector();
