# Authentication

Both endpoints return users with exactly `id`, `name`, `email` and `role`. The role is one of the three values in the [shared contract](README.md). Demo credentials are in [FRONTEND.md](../../FRONTEND.md#demo-accounts).

## POST /api/auth/login

Public. JSON body requires `email` (valid email syntax, at most 254 characters, compared case-insensitively after trimming) and `password` (1–128 characters, compared exactly). Returns 200 with `{token,user}`. Token is an opaque, nonempty string. PA3 restarts preserve valid demo tokens. A malformed body returns 400; valid credentials that do not match return 401 `invalid_credentials`. The reply describes no account existence information.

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
