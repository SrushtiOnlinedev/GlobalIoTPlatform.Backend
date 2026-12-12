# Platform Admin and Customer Account-Type Management

This document describes the Platform Admin customer-management APIs and the customer account-type change workflow in `GlobalIoTPlatform.Backend`.

## 1. Important design rules

- The Platform Database remains the central store for customers, account types, platform users, customer database mappings, and device routing.
- Each customer continues to use its own isolated Customer Database.
- `customers` remains the Platform Database customer table. Do not rename it to `companies`.
- Customer authentication and Platform Admin authentication are separate. Do not use a Customer JWT on Platform Admin routes or a Platform Admin JWT on Customer routes.
- Account types currently classify the kind of customer account. They do not currently grant feature limits or act as subscription plans. Customer roles and permissions continue to control API access.

## 2. Authentication separation

### Customer APIs

Customer-protected endpoints use the Customer authentication middleware and Customer role permissions:

```http
Authorization: Bearer <customer-access-token>
```

The Customer JWT contains `userPublicId` and `customerPublicId`. Account-type self-service endpoints require the existing `CUSTOMER_MANAGE` permission.

The Customer authentication middleware also checks that the customer is active. Deactivated customers cannot continue using protected Customer APIs with an otherwise valid, unexpired token.

### Platform Admin APIs

Platform Admin endpoints use the separate Platform Admin authentication and authorization middleware:

- `authenticatePlatform`
- `authorizePlatformRole('PLATFORM_ADMIN')`

Use a Platform Admin access token for these endpoints. Do not change or reuse the Customer JWT strategy to authorize Platform Admin operations.

## 3. Platform Admin customer operations

All endpoints in this section require Platform Admin authentication and the `PLATFORM_ADMIN` role.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/platform/customers` | List customers, with pagination. |
| `GET` | `/api/platform/customers/{customerPublicId}` | Get one customer by public ID. |
| `PATCH` | `/api/platform/customers/{customerPublicId}/status` | Activate or deactivate a customer. |

### Activate or deactivate a customer

Request:

```http
PATCH /api/platform/customers/{customerPublicId}/status
```

```json
{
  "status": 0
}
```

`status` must be an integer:

- `1` = Active
- `0` = Inactive

The API validates the customer public ID and status, then updates `customers.status` in the Platform Database. The response identifies the customer using `customer_public_id` and returns `customer_status`.

When a customer is inactive, Customer authentication blocks access to protected Customer APIs. Reactivating the customer allows its active users to authenticate and use those APIs again, subject to the normal Customer permissions.

## 4. Customer account-type choices

The currently seeded account types are:

- `End User`
- `Organization / Company`
- `Business`
- `Individual`
- `Other`

`End User` is the default internal account type. The Customer account-type choices API returns active account types other than `End User`. Customer request history displays the internal `End User` category as `Default`.

Account-type changes are reviewed by a Platform Admin. A customer's requested category does not become its actual category until the request is approved.

## 5. Customer account-type APIs

All three endpoints require a Customer JWT and the existing `CUSTOMER_MANAGE` permission.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/customer/account-types` | Get active account categories available to the customer. |
| `POST` | `/api/customer/account-type-change-requests` | Submit an account-type change request. |
| `GET` | `/api/customer/account-type-change-requests` | Get the authenticated customer's request history. |

### Get available account types

```http
GET /api/customer/account-types
```

The response contains `accountTypes`. Each item includes:

- `publicId`
- `name`
- `description`

The numeric database ID is not exposed to the Customer API.

### Submit an account-type change request

```http
POST /api/customer/account-type-change-requests
```

Request body:

```json
{
  "requestedAccountTypePublicId": "<account-type-public-id>",
  "reason": "My business has expanded and I need to update my account category."
}
```

Validation:

- `requestedAccountTypePublicId` must be a UUID for an active, selectable account type.
- `reason` is required, trimmed, and must contain 10 to 1000 characters.
- A request for the customer's current account type is rejected.
- A customer cannot have more than one pending account-type change request at a time.

Successful submission returns `201 Created` and a success message. The response does not expose the internal numeric request ID.

### Get request history

```http
GET /api/customer/account-type-change-requests
```

The response contains `requests`. Each history item includes the account type at the time the request was submitted, the requested type, `request_reason`, request status, request/review timestamps, and Platform Admin `remarks` when provided.

The `current_account_type` in a history row is a historical snapshot from submission time. It is not a live lookup of the customer's current account type.

## 6. Platform Admin account-upgrade request review

All endpoints in this section require Platform Admin authentication and the `PLATFORM_ADMIN` role.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/platform/account-upgrade-requests` | List requests, optionally filtered by status and paginated. |
| `POST` | `/api/platform/account-upgrade-requests/{requestId}/approve` | Approve a pending request. |
| `POST` | `/api/platform/account-upgrade-requests/{requestId}/reject` | Reject a pending request. |

The list endpoint supports these optional query parameters:

- `status`: `PENDING`, `APPROVED`, or `REJECTED`
- `page`: positive integer, default `1`
- `pageSize`: integer from `1` to `100`, default `20`

Approval and rejection accept an optional `remarks` string of up to 1000 characters.

### Request reason versus review remarks

These fields serve different purposes and are both returned by the Platform Admin list API:

- `request_reason`: explanation supplied by the customer when submitting a Customer-side request.
- `remarks`: comment supplied by the Platform Admin when approving or rejecting the request.

Both fields may be `null`. In particular, requests created during customer registration can have a `null` `request_reason`, because registration does not require the customer to provide a change-request explanation.

### Approval behavior

Approval is performed in a database transaction. The service locks the request and customer while reviewing it, confirms that:

1. The request exists and is still `PENDING`.
2. The customer's actual account type has not changed since the request was submitted.
3. The requested account type is still active.

If these checks pass, the service updates `customers.account_type_id`, records the review information, and changes the request status to `APPROVED`.

### Rejection behavior

Rejection records the review status, timestamp, reviewer, and optional remarks. It does not change `customers.account_type_id`.

A request that has already been reviewed cannot be approved or rejected again.

## 7. Database changes

Two Platform Database schema migrations were added for this workflow.

### Migration `004_add_account_type_upgrade_request_reason.sql`

Adds:

```sql
request_reason VARCHAR(1000) NULL
```

to `account_type_upgrade_requests`. The column is nullable to support requests created during registration, where a reason is not required.

### Migration `005_add_account_type_public_id.sql`

Adds `public_id CHAR(36)` to `account_types` and a unique key. The migration runner generates UUID v4 values for existing account types whose `public_id` is `NULL`, then modifies the column to `NOT NULL`.

Future account-type creation logic must generate a UUID on the server and insert it into `account_types.public_id` in the same insert operation. The API must not accept a caller-supplied public ID. Numeric account-type IDs remain available for internal database relationships.

Run pending Platform Database migrations with:

```bash
npm run db:migrate
```

Do not edit a migration that has already been applied to a database. Create a new migration for any future schema change.

## 8. Verified local workflow

The following workflow was tested in the local development environment:

- Customer account-type choices were retrieved successfully.
- Customer request history was retrieved successfully.
- A valid Customer-side request was submitted successfully.
- Invalid account-type public IDs were rejected.
- A second pending request was rejected with a conflict response.
- Platform Admin request listing showed the submitted customer reason.
- Platform Admin rejection recorded the review remarks.
- Platform Admin approval changed the customer's actual account type.
- `GET /api/auth/me` and the Platform Admin customer list confirmed the new actual account type.
- The Platform Admin request list returned `request_reason` and `remarks` as separate fields, including `null` values where appropriate.

These checks confirm the local tested workflow; they do not imply that production deployment, email notifications, subscriptions, or audit logging have been implemented.

## 9. Related documentation

- [`AUTHENTICATION.md`](AUTHENTICATION.md) — Customer authentication and authorization.
- [`API_FLOW_AND_DATABASE_REFERENCE.md`](API_FLOW_AND_DATABASE_REFERENCE.md) — API and database flow reference.
- [`MQTT_AND_LIVE_TELEMETRY.md`](MQTT_AND_LIVE_TELEMETRY.md) — MQTT provisioning and live telemetry.
- [`../README.md`](../README.md) — project setup, API overview, migrations, and project status.
