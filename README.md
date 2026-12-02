# EventHive API

EventHive is a backend API for managing events and booking tickets. Organizers can create and manage their own events, and attendees can browse events, book tickets and cancel their bookings. An organizer can also book tickets for an event, as long as it is not their own event.

The main goal of this project is to manage ticket availability properly and make sure users can only perform the actions they are allowed to. The API also handles ticket price calculation, booking history and seat adjustments when bookings are cancelled.

## Project links

- Live API: https://next-level-assignment-2-eventhive.onrender.com
- Interview videos (Question-2 & 3): https://drive.google.com/drive/folders/1sd4T0HSgzu1F-GpXRfm3sfoY0doU_vNZ?usp=drive_link

## Technologies used

- Node.js 24.x
- Express.js 5 and TypeScript (strict mode)
- PostgreSQL with `pg` and raw SQL (no ORM)
- bcrypt for password hashing
- jsonwebtoken for authentication
- Zod for request validation
- dotenv for environment variables

## Running the project locally

You need Node.js 24.x, npm and a PostgreSQL database. This project uses Neon for PostgreSQL.

1. Clone the repository and open the project folder in your terminal.

   ```bash
   git clone REPLACE_WITH_GITHUB_REPOSITORY_URL
   cd eventhive-api
   npm ci
   ```

2. Create a `.env` file in the root directory. Use `.env.example` as a reference.

   ```env
   PORT=5000
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   ```

   Enter your own database connection string and secret. Do not commit `.env` to GitHub. You can generate a secret using:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Start the development server.

   ```bash
   npm run dev
   ```

   The three database tables are initialized in `src/config/db.ts` when the server starts. You do not need to run a separate SQL file on a new database.

The local API base URL is `http://localhost:5000/api/v1`.

To check TypeScript, build and run the compiled project:

```bash
npm run typecheck
npm run build
npm start
```

Stop the development server before starting the compiled server on the same port.

## Project structure

```text
src/
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── auth.ts
│   ├── error.ts
│   ├── validate.ts
│   └── index.d.ts
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
├── utils/
│   ├── AppError.ts
│   └── response.ts
├── app.ts
└── server.ts
```

Each module has its own route, controller, service and validation files. Routes define the endpoints, controllers handle requests and responses, and services contain the business logic and SQL queries. Common middleware handles authentication, validation and errors.

## Authentication and roles

Signup and login are public. All events can also be viewed without logging in. For protected routes, send the token received from login using either of these formats:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

```http
Authorization: YOUR_JWT_TOKEN
```

For requests with JSON bodies, set `Content-Type: application/json`.

- `attendee`: can browse events, book tickets, view their own bookings and cancel their own bookings.
- `organizer`: has the same permissions, and can also create, update and delete their own events. They cannot book their own events.

## API endpoints

All paths below are relative to `/api/v1`. IDs, dates and tokens in the examples are sample values. Use an existing event ID, your own token and a future event date when testing bookings.

| Method | Path | Access |
| --- | --- | --- |
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |
| POST | `/events` | Organizer |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Event owner (organizer) |
| DELETE | `/events/:id` | Event owner (organizer) |
| POST | `/bookings` | Authenticated attendee or organizer |
| GET | `/bookings` | Authenticated user |
| PATCH | `/bookings/:id/cancel` | Booking owner |

### 1. Register a user

`POST /api/v1/auth/signup` — Public

The role is optional and defaults to `attendee`. Passwords are hashed with bcrypt using 10 salt rounds.

**Request body**

```json
{
    "name": "Sarah Connor",
    "email": "sarah@example.com",
    "password": "examplePassword123",
    "role": "organizer"
}
```

**Response: 201 Created**

```json
{
    "success": true,
    "message": "User registered successfully",
    "data": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@example.com",
        "role": "organizer",
        "created_at": "2026-12-02T10:00:00.000Z",
        "updated_at": "2026-12-02T10:00:00.000Z"
    }
}
```

Errors: `400` invalid input, `409` email already registered.

### 2. Login

`POST /api/v1/auth/login` — Public

**Request body**

```json
{
    "email": "sarah@example.com",
    "password": "examplePassword123"
}
```

**Response: 200 OK**

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "token": "YOUR_JWT_TOKEN",
        "user": {
            "id": 1,
            "name": "Sarah Connor",
            "email": "sarah@example.com",
            "role": "organizer"
        }
    }
}
```

Errors: `400` invalid input, `401` invalid email or password. The same error message is used for incorrect emails and passwords.

### 3. Create an event

`POST /api/v1/events` — Organizer only

The organizer ID is taken from the JWT. Available seats initially equal the total seats. Price can be zero but cannot be negative.

**Request body**

```json
{
    "title": "TypeScript Workshop",
    "description": "A workshop on TypeScript and Express.",
    "category": "tech",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500
}
```

**Response: 201 Created**

```json
{
    "success": true,
    "message": "Event created successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Workshop",
        "description": "A workshop on TypeScript and Express.",
        "category": "tech",
        "date": "2027-01-15T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-12-02T10:00:00.000Z",
        "updated_at": "2026-12-02T10:00:00.000Z"
    }
}
```

Errors: `400` invalid input, `401` missing or invalid token, `403` not an organizer.

### 4. Get all events

`GET /api/v1/events` — Public

Optional query: `GET /api/v1/events?search=typescript`. The search matches the title or description, ignoring case. Events are ordered by creation time, newest first. No request body is needed.

**Response: 200 OK**

```json
{
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
        {
            "id": 1,
            "title": "TypeScript Workshop",
            "description": "A workshop on TypeScript and Express.",
            "category": "tech",
            "date": "2027-01-15T10:00:00.000Z",
            "location": "Dhaka Tech Hub",
            "total_seats": 50,
            "available_seats": 50,
            "price": "1500.00",
            "organizer_id": 1,
            "created_at": "2026-12-02T10:00:00.000Z",
            "updated_at": "2026-12-02T10:00:00.000Z"
        }
    ]
}
```

If nothing matches, the response still has status `200` with `data: []`.

### 5. Get one event

`GET /api/v1/events/:id` — Public

Returns the event with the organizer's ID, name and email. No request body is needed.

**Response: 200 OK**

```json
{
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Workshop",
        "description": "A workshop on TypeScript and Express.",
        "category": "tech",
        "date": "2027-01-15T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-12-02T10:00:00.000Z",
        "updated_at": "2026-12-02T10:00:00.000Z",
        "organizer": {
            "id": 1,
            "name": "Sarah Connor",
            "email": "sarah@example.com"
        }
    }
}
```

Errors: `400` invalid ID, `404` event not found.

### 6. Update an event

`PATCH /api/v1/events/:id` — Event owner only (organizer)

Allowed fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. At least one field is required. Fields that are not provided stay unchanged.

If total seats change, available seats are calculated by subtracting the confirmed tickets from the new capacity. The new capacity cannot be lower than the confirmed ticket count. Changing the price does not change the total price of previous bookings.

**Request body**

```json
{
    "title": "TypeScript Masterclass",
    "total_seats": 60
}
```

**Response: 200 OK** (assuming no tickets have been sold)

```json
{
    "success": true,
    "message": "Event updated successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "description": "A workshop on TypeScript and Express.",
        "category": "tech",
        "date": "2027-01-15T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 60,
        "available_seats": 60,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-12-02T10:00:00.000Z",
        "updated_at": "2026-12-02T11:00:00.000Z"
    }
}
```

Errors: `400` invalid input, empty update or capacity below tickets sold; `401` missing or invalid token; `403` not the owner; `404` event not found.

### 7. Delete an event

`DELETE /api/v1/events/:id` — Event owner only (organizer)

An event cannot be deleted if it has confirmed bookings. If all its bookings are cancelled, they are removed along with the event. No request body is needed.

**Response: 200 OK**

```json
{
    "success": true,
    "message": "Event deleted successfully",
    "data": null
}
```

Errors: `400` invalid ID or confirmed bookings exist, `401` missing or invalid token, `403` not the owner, `404` event not found.

### 8. Book tickets

`POST /api/v1/bookings` — Any authenticated user

The event must exist, must not have started and must have enough available seats. The user cannot book their own event. The attendee ID comes from the JWT. Total price is calculated from the event price and requested ticket quantity. The booking starts with status `confirmed`, and available seats are reduced.

**Request body**

```json
{
    "event_id": 1,
    "tickets_booked": 2
}
```

**Response: 201 Created**

```json
{
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-12-02T10:00:00.000Z",
        "updated_at": "2026-12-02T10:00:00.000Z"
    }
}
```

Errors: `400` invalid input, past event or insufficient seats; `401` missing or invalid token; `403` booking own event; `404` event not found.

### 9. Get my bookings

`GET /api/v1/bookings` — Any authenticated user

Returns only the logged-in user's bookings, including confirmed and cancelled bookings, newest first. No request body is needed.

**Response: 200 OK**

```json
{
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
        {
            "id": 1,
            "event": {
                "id": 1,
                "title": "TypeScript Workshop",
                "date": "2027-01-15T10:00:00.000Z",
                "location": "Dhaka Tech Hub"
            },
            "tickets_booked": 2,
            "total_price": "3000.00",
            "status": "confirmed",
            "created_at": "2026-12-02T10:00:00.000Z"
        }
    ]
}
```

If the user has no bookings, the response has status `200` with `data: []`.

Error: `401` missing or invalid token.

### 10. Cancel a booking

`PATCH /api/v1/bookings/:id/cancel` — Booking owner only

A confirmed booking can be cancelled before the event starts. Its status changes to `cancelled` and its tickets are added back to the available seats. The original price and quantity remain in the booking record. No request body is needed.

**Response: 200 OK**

```json
{
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "cancelled",
        "created_at": "2026-12-02T10:00:00.000Z",
        "updated_at": "2026-12-02T11:00:00.000Z"
    }
}
```

Errors: `400` invalid ID or event already started, `401` missing or invalid token, `403` booking belongs to another user, `404` booking not found, `409` already cancelled.

## Error responses

The API uses a common format for errors. Validation errors include the fields that failed validation, for example:

```json
{
    "success": false,
    "message": "Validation Error",
    "errors": [
        {
            "field": "email",
            "message": "Invalid email address"
        }
    ]
}
```

Business rule errors may not include the `errors` array:

```json
{
    "success": false,
    "message": "Insufficient available seats for this event"
}
```

| Status | Meaning |
| --- | --- |
| 200 | Successful retrieval, update, cancellation or deletion (also login) |
| 201 | User, event or booking created |
| 400 | Invalid input or business rule failure |
| 401 | Missing or invalid authentication, or incorrect login credentials |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Duplicate email or already cancelled booking |
| 500 | Unexpected server error |

## Database and booking logic

There are three tables: `users`, `events` and `bookings`. Events reference their organizers, and bookings reference their events and attendees. The database uses foreign keys, unique and check constraints to help keep the records valid.

Booking, cancellation, event update and deletion use transactions and row locking to keep seat counts consistent. If any step fails, the transaction is rolled back. SQL values are passed using placeholders instead of joining user input into query strings. Ticket prices are stored as PostgreSQL decimal values and returned as strings, for example `"1500.00"`.

## Testing

The endpoints can be tested using Postman. Start by registering an organizer and an attendee, log in as both, and use their tokens to check the protected endpoints. A useful test is to create an event, book tickets, check the available seats, cancel the booking and check that the seats are restored. Also check invalid tokens, ownership restrictions, wrong passwords and insufficient seats.
