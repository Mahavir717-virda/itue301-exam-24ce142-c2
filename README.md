# MediSlot Clinic Appointment Booking System

MediSlot is a React and Express appointment system. Patients can register/login, view doctors, book appointments and cancel booked appointments. Doctors can open a doctor panel and update availability/status.

## Folder structure

- `frontend/` - React Vite application
- `backend/` - Express API, Mongoose models and middleware

## Run backend

1. Start MongoDB locally or use MongoDB Atlas.
2. Copy `backend/.env.example` to `backend/.env`.
3. Add your `MONGO_URI` and `JWT_SECRET`.
4. Run:
   ```powershell
   cd backend
   npm install
   npm run seed
   npm start
   ```
   Backend starts with `node server.js` or `npm start` on `http://localhost:5000`.

## Run frontend

1. Copy `frontend/.env.example` to `frontend/.env`.
2. Run:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

Open the Vite address shown in the terminal.

## MongoDB setup

Create a database and use it in `MONGO_URI`, for example `mongodb://127.0.0.1:27017/medislot`. Run `npm run seed` in the backend to create three doctors. One seed doctor is unavailable. Create a doctor login by inserting/updating a User document with `role: "doctor"`. The password must be bcrypt hashed.

## API Richardson Maturity Level

This API is at **Level 2** of the Richardson Maturity Model. It uses separate HTTP methods and resource URLs such as `/appointments/:id/cancel`, and it returns HTTP status codes such as 200, 201, 400, 401, 403, 404, 409 and 500.

## Bundle size evidence

| Build | Main JS bundle |
|---|---:|
| Before DoctorPanel lazy loading | 268.30 kB |
| After DoctorPanel lazy loading | 269.34 kB |

After lazy loading, `dist/assets/DoctorPanel-Daur2UWK.js` is created as a 0.21 kB separate chunk. Take screenshots of the build output and of DevTools Network under Slow 3G after opening `/doctor`.

## Cache timing evidence

Run three `GET /api/v1/doctors` MISS requests after clearing the 60-second cache, then three HIT requests.

| Request | MISS time (ms) | Request | HIT time (ms) |
|---|---:|---|---:|
| 1 | ___ | 1 | ___ |
| 2 | ___ | 2 | ___ |
| 3 | ___ | 3 | ___ |
| Average | ___ | Average | ___ |

Add the actual Postman numbers here. The average HIT is expected to be lower because the second and later requests are read from memory instead of MongoDB.

## Event evidence

The `POST /api/v1/appointments` route emits `appointment-booked`. The shared EventEmitter listener waits two seconds before logging `[REMINDER] done`, but the listener does not delay the HTTP response. The POST requestLogger line should appear before the reminder done log.

## Scaling analysis

Three stateless instances would each have a separate in-memory `node-cache`, so cache data and invalidation would not be shared; use Redis for one shared cache and shared invalidation. A custom in-process EventEmitter would send reminders only from the instance that handled the booking; use Redis Pub/Sub or a message queue with a separate worker. Two instances can both pass the same slot clash check before one save; use an atomic database/unique booking lock or a transaction plus a unique compound key for the same doctor, date and slot. Stateless services should keep state in shared services such as MongoDB and Redis.

## Database error evidence

Mongoose `ValidationError` responses become 400 with a list of messages. MongoDB duplicate key errors become 409. `CastError` becomes 400. For example, registration with an already-used email gives 409.
