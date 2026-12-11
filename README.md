# Start servers
The project requires two PHP developmental servers to work correctly in its current state.

Start one in the /api directory. This server must be started on port 8000 as it is reserved for the backend.

Start the other in the /client directory. This server may be started on any port of your choosing.

/api
```bash
php -S localhost:8000 index.php
```

/client
```bash
php -S localhost:8001
```

# API Documentation

> Generated from the PHP source code in the supplied `api.zip` archive.
>
> **Important:** This API is an in-progress implementation backed by JSON files, not PostgreSQL. Some endpoints have inconsistent status codes or validation. Notes below describe the behavior visible in the source rather than an idealized API.

## Base URL and request format

The router maps requests to the root paths shown below. The supplied test setup runs the API at:

```text
http://localhost:8000
```

- `GET` parameters are passed in the query string.
- `POST`, `PATCH`, and `DELETE` request bodies are JSON.
- Send `Content-Type: application/json` with JSON requests.
- Successful and error responses are generally JSON. Some message endpoints return a plain JSON string for certain errors.
- CORS middleware is invoked by the router; `OPTIONS` requests receive `200`.

Example:

```http
GET /users?id=65e10aa11a001
```

```http
POST /users
Content-Type: application/json

{
  "name": "Alex",
  "email": "alex@example.com",
  "pwd": "secret"
}
```

## Conventions

### Boolean-like fields

Many fields are represented as integers:

- `0` = false / disabled
- `1` = true / enabled

Where validation is implemented, these values are expected to be JSON integers, not strings or JSON booleans.

### IDs

New records receive IDs generated with PHP `uniqid()`. Treat IDs as opaque strings.

### Common response patterns

| Status | Meaning in this API |
|---|---|
| `200` | Request succeeded |
| `201` | Resource created |
| `400` | Missing/invalid request data or other handled error |
| `401` | Permission check failed (on endpoints that implement it) |
| `403` | Invalid credentials when deleting a user |
| `404` | Resource or relationship not found |
| `405` | Method not allowed (implemented by some controllers) |
| `409` | Duplicate resource/relationship or forbidden action (varies by endpoint) |

The exact status code depends on the controller; see each endpoint.

---

# Endpoints

## Users — `/users`

### `GET /users`

Returns all users.

**Response:** `200`

### `GET /users?id={userId}`

Returns one user by ID.

| Parameter | Required | Description |
|---|---:|---|
| `id` | Yes | User ID |

**Responses:** `200` on success, `404` if no user is found.

### `GET /users?email={email}&pwd={password}`

Looks up a user by email and checks the supplied password.

| Parameter | Required | Description |
|---|---:|---|
| `email` | Yes | User email |
| `pwd` | Yes | Password |

**Responses:** `200` on success; `400` for incorrect email or password.

If neither `id` nor both `email` and `pwd` are supplied, the endpoint returns all users.

### `POST /users`

Creates a user.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `name` | Yes | User name |
| `email` | Yes | Email address; must not already exist |
| `pwd` | Yes | Password |

Example:

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "pwd": "secret"
}
```

**Responses:** `201` created, `400` missing fields, `409` email already exists.

### `PATCH /users`

Updates a user's profile fields.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `id` | Yes | User ID |
| `name` | No | New name |
| `email` | No | New email |
| `pwd` | No | New password |

Only supplied/non-null fields are changed.

**Responses:** `200` updated, `400` missing ID, `404` user not found.

### `DELETE /users`

Deletes a user after checking the supplied credentials.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `id` | Yes | User ID |
| `email` | Yes | Email belonging to the user |
| `pwd` | Yes | Password belonging to the user |

**Responses:** `200` deleted, `400` missing fields, `403` invalid email/password, `404` user not found.

---

## Calendars — `/calendars`

### `GET /calendars`

Returns all calendars.

**Response:** `200` (the service throws when the calendar collection is empty, which the controller reports as `404`).

### `GET /calendars?id={calId}`

Returns one calendar.

| Parameter | Required | Description |
|---|---:|---|
| `id` | Yes | Calendar ID |

**Responses:** `200`, or `404` if not found.

### `GET /calendars?userId={userId}`

Returns calendars associated with a user through `users_calendars`.

| Parameter | Required | Description |
|---|---:|---|
| `userId` | Yes | User ID |

**Response:** `200` with an array (which may be empty).

### `POST /calendars`

Creates a calendar and automatically creates a creator membership for `creatorId`.

**JSON body:**

| Field | Required | Type | Description |
|---|---:|---|---|
| `name` | Yes | string | Calendar name |
| `description` | Yes | string | Calendar description |
| `isPublic` | Yes | integer `0` or `1` | Whether the calendar is public |
| `creatorId` | Yes | string | ID of the user creating the calendar |

Example:

```json
{
  "name": "Study group",
  "description": "Shared study calendar",
  "isPublic": 0,
  "creatorId": "65e10aa11a001"
}
```

The created calendar has `isDeleted: 0`. Its creator membership is created with `isCreator: 1` and `canAll: 1`.

**Responses:** `201` created, `400` invalid `isPublic`, `404` if creator/calendar relationship creation fails or the creator does not exist.

### `PATCH /calendars`

Updates calendar details. The supplied `userId` must be a member with `canAll: 1`.

**JSON body:**

| Field | Required | Type | Description |
|---|---:|---|---|
| `calId` | Yes | string | Calendar ID |
| `userId` | Yes | string | User requesting the update |
| `name` | No | string | New name |
| `description` | No | string | New description |
| `isPublic` | No | integer `0` or `1` | Public visibility |
| `isDeleted` | No | integer `0` or `1` | Deleted flag |

At least one editable field must be supplied.

**Responses:** `200` updated, `400` missing membership or no editable fields/invalid values, `401` insufficient permission, `404` calendar or user not found.

### `DELETE /calendars`

Deletes a calendar record. The supplied user must be a member and must have `canAll: 1` or `canDelete: 1`.

**JSON body:**

```json
{
  "calId": "673a1f8b2c4d1",
  "userId": "65e10aa11a001"
}
```

**Responses:** `200` deleted, `400` missing membership, `401` insufficient permission, `404` calendar or user not found.

---

## Calendar memberships — `/users_calendars`

This resource represents the relationship between users and calendars, including calendar permissions.

### `GET /users_calendars`

Returns all membership records. The service reports `404` if there are no records.

### `GET /users_calendars?id={id}`

Returns one membership by relationship ID.

### `GET /users_calendars?userId={userId}`

Returns all calendar memberships for a user.

### `GET /users_calendars?calId={calId}`

Returns all memberships for a calendar.

For filtered requests, the referenced user/calendar must exist. Successful responses use `200`; missing referenced resources or relationship IDs use `404`.

### `POST /users_calendars`

Adds a user to a calendar.

**JSON body:**

| Field | Required | Type | Default |
|---|---:|---|---:|
| `userId` | Yes | string | — |
| `calId` | Yes | string | — |
| `isCreator` | Yes | integer `0` or `1` | — |
| `canAll` | Yes | integer `0` or `1` | — |
| `canDelete` | No | integer `0` or `1` | `0` |
| `canAddEvent` | No | integer `0` or `1` | `0` |
| `canRemoveEvent` | No | integer `0` or `1` | `0` |
| `canPostMsg` | No | integer `0` or `1` | `0` |
| `canAddUser` | No | integer `0` or `1` | `0` |
| `canRemoveUser` | No | integer `0` or `1` | `0` |
| `hasPinned` | No | integer `0` or `1` | `0` |

**Responses:** `201` created, `400` missing/invalid fields, `404` user or calendar not found, `409` membership already exists.

### `PATCH /users_calendars`

Changes permissions for an existing membership. Identify the membership by the pair `userId` and `calId`.

**JSON body:**

| Field | Required | Type | Description |
|---|---:|---|---|
| `userId` | Yes | string | Member user ID |
| `calId` | Yes | string | Calendar ID |
| `canAll` | No | integer `0` or `1` | All permissions |
| `canDelete` | No | integer `0` or `1` | Delete calendar |
| `canAddEvent` | No | integer `0` or `1` | Add events |
| `canRemoveEvent` | No | integer `0` or `1` | Remove events |
| `canPostMsg` | No | integer `0` or `1` | Post calendar messages |
| `canAddUser` | No | integer `0` or `1` | Add calendar members |
| `canRemoveUser` | No | integer `0` or `1` | Remove calendar members |
| `hasPinned` | No | integer `0` or `1` | Pinned flag |

At least one permission field is required. The implementation silently ignores permission values that are not integer `0` or `1`.

**Responses:** `200` updated, `400` missing/no patchable fields, `404` user, calendar, or membership not found.

### `DELETE /users_calendars`

Removes a membership.

**JSON body:**

```json
{
  "userId": "65e10aa11a001",
  "calId": "673a1f8b2c4d1"
}
```

**Responses:** `200` deleted, `400` missing fields, `404` user/calendar/membership not found.

**Implementation note:** The service contains a commented-out authorization check. The current deletion operation does not enforce a caller permission check.

---

## Events — `/events`

### `GET /events`

Returns all events.

**Response:** `200`

### `GET /events?eventId={eventId}`

Returns one event.

**Responses:** `200`, `404` if not found.

### `GET /events?calId={calId}`

Returns events belonging to a calendar.

**Responses:** `200`, `404` if the calendar does not exist.

Do not supply both `eventId` and `calId`; that combination returns `400`.

### `POST /events`

Creates an event in a calendar. The user must be a member with `canAddEvent: 1` or `canAll: 1`.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `date` | Yes | Event date |
| `name` | Yes | Event name |
| `description` | Yes | Event description |
| `time` | Yes | Event time |
| `location` | Yes | Event location |
| `calId` | Yes | Calendar ID |
| `userId` | Yes | User creating the event |
| `tags` | No | Tags; defaults to an empty string |

Example:

```json
{
  "date": "2026-12-20",
  "name": "Project meeting",
  "description": "Discuss project progress",
  "time": "14:00",
  "location": "Room 2",
  "tags": "school,project",
  "calId": "673a1f8b2c4d1",
  "userId": "65e10aa11a001"
}
```

**Responses:** `201` created, `400` missing attributes or user not in calendar, `401` insufficient permission, `404` calendar or user not found.

### `PATCH /events`

Updates an event. The user must be a member of the specified calendar and have `canAddEvent: 1` or `canAll: 1`.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `eventId` | Yes | Event ID |
| `calId` | Yes | Calendar ID |
| `userId` | Yes | User requesting the change |
| `name` | No | New event name |
| `date` | No | New date |
| `time` | No | New time |
| `description` | No | New description |
| `location` | No | New location |
| `tags` | No | New tags |
| `isDeleted` | No | New deleted status for event |

At least one editable field is required.

**Responses:** `200` updated, `400` missing/no patchable attributes or user not in calendar, `401` insufficient permission, `404` event/calendar/user not found.

### `DELETE /events`

Deletes an event. The user must be a member of the specified calendar and have `canRemoveEvent: 1` or `canAll: 1`.

**JSON body:**

```json
{
  "eventId": "event-id",
  "calId": "calendar-id",
  "userId": "user-id"
}
```

**Responses:** `200` deleted, `400` missing attributes or user not in calendar, `401` insufficient permission, `404` event/calendar/user not found.

---

## Event memberships / attendance — `/users_events`

This resource connects users to events and stores attendance/interest flags.

### `GET /users_events`

Returns all user-event relationships.

### `GET /users_events?id={id}`

Returns one relationship by ID.

### `GET /users_events?userId={userId}`

Returns relationships for a user.

### `GET /users_events?eventId={eventId}`

Returns relationships for an event.

### `GET /users_events?userId={userId}&eventId={eventId}`

Returns the matching relationship for the user/event pair.

Successful requests return `200`. A missing pair/ID is reported as an error (the service's exception does not specify a status code, so the controller defaults to `400`).

### `POST /users_events`

Adds a user to an event.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `userId` | Yes | User ID |
| `eventId` | Yes | Event ID |
| `isCreator` | Yes | Integer flag indicating whether the user created the event |

The service initializes `isInterested`, `isComing`, and `isNotComing` to `0`. If `isCreator` is truthy, `isComing` is initialized to `1`. For events in private calendars, the user must be a member of that calendar.

**Responses:** `201` created, `400` missing/invalid attributes, `401` user is not in the private calendar, `404` event not found, `409` relationship already exists.

### `PATCH /users_events`

Updates attendance or interest.

**JSON body:**

| Field | Required | Type | Description |
|---|---:|---|---|
| `userId` | Yes | string | User ID |
| `eventId` | Yes | string | Event ID |
| `isInterested` | No | integer `0` or `1` | Interest flag |
| `isComing` | No | integer `0` or `1` | Attendance confirmation |
| `isNotComing` | No | integer `0` or `1` | Declined attendance |

At least one flag is required. Setting `isComing` to `1` also sets `isNotComing` to `0`; setting `isNotComing` to `1` also sets `isComing` to `0`.

**Responses:** `200` updated, `400` invalid values/no patchable attributes, `404` event or relationship not found.

### `DELETE /users_events`

Deletes a relationship. Supply either `id`, or the `userId` and `eventId` pair.

**JSON body examples:**

```json
{
  "id": "relationship-id"
}
```

or

```json
{
  "userId": "user-id",
  "eventId": "event-id"
}
```

**Response:** `200` on success; errors are generally returned as `400` or `404` depending on the failure.

---

## User-to-user relationships — `/users_users`

Stores friend and block relationship data between two users.

### `GET /users_users`

Returns all relationships.

### `GET /users_users?userId={userId}`

Returns all relationships involving the specified user.

### `GET /users_users?userId1={id1}&userId2={id2}`

Returns the relationship between the two users. The service checks both possible user orderings.

**Responses:** `200` on success; controller returns `404` for service exceptions, including invalid IDs or no relation. Supplying only one of `userId1` and `userId2` returns `400`.

### `POST /users_users`

Creates a relationship or updates an existing relationship for the actor/target pair.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `actor` | Yes | User performing the action |
| `userId` | Yes | Other user |
| `blocks` | One of `blocks` or `friends` | Optional block flag |
| `friends` | One of `blocks` or `friends` | Optional friend flag |

The controller converts truthy/falsy input values to integer `1`/`0`. Self-relations are rejected. When a new relationship is created, the actor's block state is stored in `1blocks2`; `2blocks1` starts at `0`. If a relationship already exists, the request updates the existing relationship.

**Responses:** `200` (the controller uses `200`, including for creation), `400` missing attributes, self-relation, or invalid users.

### `PATCH /users_users`

Updates block and/or friend state for an existing relationship.

**JSON body:**

```json
{
  "actor": "user-id-1",
  "userId": "user-id-2",
  "blocks": 1,
  "friends": 0
}
```

At least one of `blocks` or `friends` is required. `blocks` updates the direction corresponding to the actor's position in the stored relationship; `friends` updates the shared friend flag.

**Responses:** `200` updated, `400` missing attributes, self-relation, invalid users, or missing relationship.

### `DELETE /users_users`

Deletes a relationship using either its relationship ID or both user IDs.

**JSON body:**

```json
{ "id": "relationship-id" }
```

or

```json
{
  "user1Id": "user-id-1",
  "user2Id": "user-id-2"
}
```

**Responses:** `200` deleted; failures are returned as `400`.

---

## Calendar messages — `/cal_msgs`

### `GET /cal_msgs`

Returns all calendar messages.

### `GET /cal_msgs?calId={calId}`

Returns messages for a calendar.

### `GET /cal_msgs?calId={calId}&actor={senderId}`

Returns messages in the calendar from the specified sender.

The filtered `actor` value is compared to each message's `senderId`.

**Responses:** `200`; `404` when the `calId` + `actor` filter finds no messages. A calendar-only filter can return an empty array.

### `POST /cal_msgs`

Creates a calendar message. The sender must be a member of the calendar and have `canPostMsg: 1` or `canAll: 1`.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `senderId` | Yes | Sender user ID |
| `calId` | Yes | Calendar ID |
| `content` | Yes | Message content |

The server sets `date`, `time`, and `hasChanged: 0`.

**Responses:** `201` created, `400` missing attributes, `404` invalid calendar/user or user not a member, `409` forbidden to post.

### `PATCH /cal_msgs`

Edits a calendar message. Only the original sender may edit it.

**JSON body:**

```json
{
  "id": "message-id",
  "userId": "sender-user-id",
  "content": "Updated message"
}
```

The service sets `hasChanged: 1`.

**Responses:** `200` updated, `400` missing attributes, `404` message not found, `409` user is not the sender.

### `DELETE /cal_msgs`

Deletes a calendar message. Only the original sender may delete it.

**JSON body:**

```json
{
  "id": "message-id",
  "userId": "sender-user-id"
}
```

**Responses:** `200` deleted, `400` missing attributes, `404` message not found, `409` user is not the sender.

---

## Private messages — `/priv_msgs`

### `GET /priv_msgs`

Returns all private messages.

### `GET /priv_msgs?userId={userId}`

Returns messages where the user is either sender or receiver.

**Responses:** `200`; `404` if the filtered result is empty.

### `POST /priv_msgs`

Creates a private message.

**JSON body:**

| Field | Required | Description |
|---|---:|---|
| `userId` | Yes | Sender user ID |
| `receiverId` | Yes | Recipient user ID |
| `content` | Yes | Message content |

The server sets `date`, `time`, and `hasChange: false`.

**Responses:** `200` created (as implemented), `400` missing fields, `404` recipient does not exist.

### `PATCH /priv_msgs`

Edits a private message.

**JSON body:**

```json
{
  "privMsgId": "message-id",
  "content": "Updated message"
}
```

The service sets `hasChange: true`.

**Responses:** `200` updated, `400` missing fields, `404` message not found.

**Note:** The implementation does not check that the caller is the sender before editing.

### `DELETE /priv_msgs`

Deletes a private message.

**JSON body:**

```json
{
  "privMsgId": "message-id"
}
```

**Responses:** `200` deleted, `400` missing ID, `404` message not found.

**Note:** The implementation does not check that the caller is the sender before deleting.

---

## Database reset / backup — `/backup`

> This endpoint restores JSON data from the repository's `db-backup` directory. It is destructive to current data.

### `GET /backup?entity={entity}`

Restores one entity's JSON data from its backup.

Supported entity names:

- `users`
- `calendars`
- `events`
- `users_calendars`
- `users_events`
- `users_users`
- `cal_msgs`
- `priv_msgs`

### `GET /backup?entity=all`

Restores all supported entities.

**Response:** `200`

```json
{
  "success": "done"
}
```

**Errors:** `400` missing `entity` or invalid entity; `405` method other than `GET`.

---

# Data model overview

The JSON files in `api/repository/db/` indicate the following resource collections:

| Collection | Purpose |
|---|---|
| `users` | User accounts (`id`, `name`, `email`, `pwd`) |
| `calendars` | Calendars (`id`, `name`, `description`, `isPublic`, `isDeleted`) |
| `events` | Events belonging to calendars |
| `users_calendars` | User membership and permission flags for calendars |
| `users_events` | User participation and interest in events |
| `users_users` | Friend/block relationship between two users |
| `cal_msgs` | Messages posted in calendars |
| `priv_msgs` | Direct messages between users |

## Permission fields on `users_calendars`

| Field | Intended capability indicated by its name |
|---|---|
| `isCreator` | Marks the calendar creator |
| `canAll` | Grants the broad permission bypass used by several services |
| `canDelete` | Delete calendar |
| `canAddEvent` | Create and, in the current event PATCH implementation, edit events |
| `canRemoveEvent` | Delete events |
| `canPostMsg` | Post calendar messages |
| `canAddUser` | Permission flag is stored; no enforcement was found in the inspected membership-add service |
| `canRemoveUser` | Permission flag is stored; no enforcement was found in the inspected membership-remove service |
| `hasPinned` | Stored flag; exact behavior is not established by the inspected API code |

---

# Running the API locally

The test README in the archive describes this setup:

1. Start a PHP development server from the `api` directory on port `8000`.
2. Start a second PHP development server from `api/test` on a different port.
3. Open the test server in a browser. The test script runs automatically.
4. The tests restore the relevant JSON database backup after each endpoint's test group.

The test page sends requests to `http://localhost:8000`.

---

# Implementation notes and limitations

These are observations from the supplied source code and are important when integrating with the API:

1. **Storage:** `DBAccess` reads and writes JSON files under `api/repository/db/`. The supplied archive does not show a PostgreSQL-backed implementation.
2. **Authentication:** There is no general authentication/session or token middleware in the inspected router. Many endpoints accept a `userId` in the request and use it for permission checks; this should not be treated as secure identity verification.
3. **Password handling:** User passwords are stored and compared directly as `pwd` values in the service. They are not hashed in the inspected implementation. User GET endpoints can return stored user records, so avoid exposing this API publicly as-is.
4. **Private messages:** Editing and deleting private messages do not verify that the requesting user owns the message.
5. **Calendar membership deletion:** The authorization check in `removeUserFromCal` is commented out.
6. **Calendar membership permission updates:** `changePermissions` does not verify that the requester has administrative permission. It identifies the target membership by `userId` + `calId`.
7. **Status codes differ:** For example, private-message creation returns `200`, while most resource creation endpoints return `201`. User-to-user relationship creation also returns `200`.
8. **Input validation differs:** Some services validate integer flags strictly; others coerce truthy/falsy values or silently ignore invalid permission values.
9. **Event permission naming:** Event creation and editing both check `canAddEvent`; event deletion checks `canRemoveEvent`.
10. **Backup endpoint:** `/backup` is exposed as a GET route and overwrites live JSON data. It should not be available to untrusted clients.
11. **No formal schema contract:** Date/time formats and some field types are not consistently validated by the implementation. Follow the examples, but confirm formats against the client that consumes the API.

