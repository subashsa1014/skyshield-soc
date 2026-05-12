# SkyShield SOC

A full-stack, real-time cybersecurity defense dashboard for blue-team monitoring and incident response.

## Features

- Real-time alert monitoring via Socket.IO
- Incident management and tracking
- Simulated security event detector
- JWT-based authentication
- Severity-based alert categorization
- Live terminal-style event feed
- Docker-based deployment

## Folder Structure

```
skyshield-soc/
├── README.md
├── .env.example
├── docker-compose.yml
├── database/
│   └── init.sql
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── db.js
│       ├── middleware.js
│       └── routes/
│           ├── health.js
│           ├── auth.js
│           ├── alerts.js
│           └── incidents.js
├── detector/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js
│       └── events.js
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles/main.css
        ├── utils/api.js
        ├── utils/auth.js
        ├── pages/Login.jsx
        ├── pages/Dashboard.jsx
        ├── components/AlertCard.jsx
        ├── components/EventFeed.jsx
        ├── components/SeveritySummary.jsx
        └── components/IncidentPanel.jsx
```

## Architecture

SkyShield SOC uses a microservice-style architecture with four services:

1. **Backend** - Node.js + Express REST API with Socket.IO for real-time updates
2. **Frontend** - React + Vite SPA with a dark SOC-style theme
3. **Detector** - Simulated security event generator that feeds alerts to the backend
4. **PostgreSQL** - Database for users, alerts, and incidents

All services are containerized using Docker Compose for local development.

## Local Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

2. Start all services:
   ```bash
   docker-compose up --build
   ```

3. Access the frontend at `http://localhost:5173`

## Demo Login

- Email: `admin@skyshield.local`
- Password: `SkyShield123!`

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /health | Health check | None |
| POST | /auth/login | Login with JWT | None |
| GET | /alerts | Get all alerts | JWT |
| POST | /alerts | Create alert | JWT |
| GET | /incidents | Get all incidents | JWT |
| POST | /incidents | Create incident | JWT |

## Security Notes

- Passwords are hashed using bcrypt
- PostgreSQL queries are parameterized to prevent SQL injection
- Rate limiting is applied to API endpoints
- Helmet.js secures HTTP headers
- CORS is configured for frontend origin only
- JWT tokens expire after 1 hour

## Future Enhancements

- Role-based access control (RBAC)
- Interactive threat map visualization
- Alert correlation and grouping
- Integration with real SIEM data sources
- Automated incident response playbooks
- Mobile-responsive dashboard improvements

