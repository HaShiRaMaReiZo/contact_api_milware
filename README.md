## node_api contacts service

Serverless API (Node on Vercel) that accepts a user's full contact list from the Flutter `tracking_app` and stores it in PostgreSQL.

### Endpoint

- **POST** `/api/contacts`
- **Headers**
  - `Content-Type: application/json`
  - `X-API-Key: <secret>` (must match `API_KEY` in Vercel environment)
- **Body**
  ```json
  {
    "userId": "some-user-id-or-device-id",
    "contacts": [
      {
        "id": "optional-device-contact-id",
        "name": "John Doe",
        "phones": ["+959123456789"],
        "emails": ["john@example.com"]
      }
    ]
  }
  ```

### Database

Use `sql/init_contacts.sql` to create the `contacts` table:

- `id` BIGSERIAL primary key
- `user_id` text (who owns the contacts)
- `device_contact_id` text (optional, as on the device)
- `name` text
- `phones` text[]
- `emails` text[]

### Environment variables (Vercel)

Configure these in the Vercel dashboard:

- `PGHOST`
- `PGPORT`
- `PGUSER`
- `PGPASSWORD`
- `PGDATABASE`
- `API_KEY` – shared secret used by the Flutter app.

