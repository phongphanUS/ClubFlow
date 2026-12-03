# Authentication

Both endpoints return users with exactly `id`, `name`, `email` and `role`. The role is one of the three values in the [shared contract](README.md). Demo credentials are in [FRONTEND.md](../../FRONTEND.md#demo-accounts).

## POST /api/auth/login

Public. JSON body requires `email` (an email address of at most 254 characters or a one-digit demo login ID) and `password` (1–128 characters, compared exactly against a stored password hash). The login identifier is trimmed and email matching is case-insensitive. The `email` key carries either identifier. Returns 200 with `{token,user}`. A demo ID selects the same account and profile as its email login. `user.email` always contains the account's email address. A malformed body returns 400. Well-formed credentials that do not match return the same 401 `invalid_credentials` for an unknown identifier or a wrong password.

PA4 signs the JWT with `JWT_SECRET`, with an `exp` no more than 24 hours after issuance on the real clock. The server requires `JWT_SECRET` at startup. Every protected request verifies the token and derives the role from its verified claims. A missing, unsigned, malformed, tampered, expired or wrongly signed token returns 401 `authentication_required`.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"studenta@clubflow.test","password":"studenta-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"token":"...","user":{"id":"U-A","name":"Student A","email":"studenta@clubflow.test","role":"applicant"}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"studenta@clubflow.test","password":"wrong-demo-password"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{"code":"invalid_credentials","message":"Email or password is incorrect.","fieldErrors":{},"details":{}}
```

### Numbered demo logins

```http
POST /api/auth/login
Content-Type: application/json

{"email":"1","password":"1"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"token":"...","user":{"id":"U-EXEC","name":"Club Executive","email":"exec@clubflow.test","role":"executive"}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"2","password":"2"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"token":"...","user":{"id":"U-A","name":"Student A","email":"studenta@clubflow.test","role":"applicant"}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"3","password":"3"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"token":"...","user":{"id":"I01","name":"Interviewer Content","email":"content@clubflow.test","role":"interviewer"}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"4","password":"4"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"token":"...","user":{"id":"I02","name":"Interviewer Communications","email":"comms@clubflow.test","role":"interviewer"}}
```

## GET /api/auth/me

Any authenticated role. Returns 200 with `{user}`. Missing or invalid authorization returns 401. The response contains no password or replacement token.

```http
GET /api/auth/me
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"user":{"id":"U-EXEC","name":"Club Executive","email":"exec@clubflow.test","role":"executive"}}
```

```http
GET /api/auth/me
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{"code":"authentication_required","message":"Sign in to continue.","fieldErrors":{},"details":{}}
```

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
- 2026-11-30 — Added numbered demo logins for Executive, Student A and Interviewer Content at the user's request. Email credentials and response fields still work as documented.
- 2026-11-30 — Added demo login `4` for Interviewer Communications so both interviewer accounts can be tested with numbered credentials.
- 2026-12-03 — Specified PA4 JWT issuance and verification while retaining email and numbered sign-ins and the existing response fields.
