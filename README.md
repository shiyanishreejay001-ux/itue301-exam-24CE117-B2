# SwiftParcel Courier Booking & Tracking

Repository: `itue301-exam-24CE117-B2`
Report: `24CE117_SetA_Report.pdf`

SwiftParcel is an exam project with a React (Vite) frontend and Express/MongoDB backend.

## Repository structure

- `frontend/`: React application
- `backend/`: Express REST API

## Run instructions

### MongoDB

1. Start MongoDB locally or create a MongoDB Atlas cluster.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
4. Seed hubs: `cd backend && node seed.js`

### Backend

```powershell
cd backend
npm install
npm start
```

The backend starts with `node server.js` or `npm start` on port `5000`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` in `frontend/.env.example` when the API is not at `http://localhost:5000`.

The seed script creates these local demo accounts:

- Customer: `customer@swiftparcel.test` / `customer123`
- Agent: `agent@swiftparcel.test` / `agent123`
- Admin: `admin@swiftparcel.test` / `admin123`

Run `node seed.js` again to create or refresh the local demo accounts. The seed script preserves existing hub data.

Delivery agents can list all parcels with `GET /api/v1/parcels` and advance each parcel one step at a time through the prescribed status flow. Admins can view the network parcel list and toggle hub availability.

Customers can search their parcel list by tracking ID or destination, filter by status, refresh shipment data, and copy tracking IDs from parcel cards.

## API Richardson maturity

This API reaches Richardson Maturity Level 2. It uses resource-oriented URLs and standard HTTP verbs/status codes. Hypermedia links (HATEOAS) are not provided, so it does not reach Level 3.

## Lazy-loading bundle evidence

| Build | Main JS bundle |
|---|---:|
| Before lazy loading | Record by building the same app with AgentPanel imported eagerly |
| After lazy loading | 270.47 kB for main JS; AgentPanel chunk 0.23 kB |

The build also creates a separate chunk for `AgentPanel`.

## Cache response-time evidence

| Request | X-Cache | Response time (ms) |
|---|---|---:|
| MISS 1 | MISS | 82.22 |
| MISS 2 | MISS | 37.13 |
| MISS 3 | MISS | 29.77 |
| HIT 1 | HIT | 31.89 |
| HIT 2 | HIT | 21.90 |
| HIT 3 | HIT | 22.05 |

HIT average: 25.28 ms. MISS average: 49.71 ms.

The HIT average should be lower because data is served from memory instead of MongoDB.

## Three-instance scaling analysis

The local `node-cache` is per-process, so each instance has separate, potentially stale cache entries and invalidation on one instance cannot clear the others. The in-process `EventEmitter` is also instance-local, so a booked parcel event on one instance cannot reach listeners on another instance. For stateless services, replace node-cache with shared Redis and replace the in-process EventEmitter with RabbitMQ/Kafka/Azure Service Bus plus a worker, allowing all instances to share cache state and background jobs safely.
