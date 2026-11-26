# Northstar banking dashboard concept

A responsive HTML/CSS dashboard concept for a small, manually operated financial service. Open `index.html` in a browser to preview the user dashboard. Use the **Personal / Admin** switch in the sidebar to preview both roles. The floating chat button opens the support widget.

The interactions are a frontend demo. Funding, withdrawal requests, chat messages and admin review actions do not persist or move money.

## Product outline

### Customer dashboard

- Show available balance, received and withdrawn summaries, and account activity.
- Show funding records created by an administrator.
- Let a customer submit a withdrawal request with amount and bank details.
- Show each request's status: pending, processing, completed, or rejected.
- Provide a floating direct support chat. Show unread state and conversation history.

### Admin dashboard

- List customer accounts and balances; open a customer's account history.
- Credit an account manually, recording amount, note, admin, and timestamp.
- Review withdrawal requests, verify the destination details, then mark them processing, paid, or rejected. Record the admin and any payout reference.
- Reply to customer conversations in the support inbox.
- Keep an audit history of all balance adjustments and request status changes.

## PHP implementation notes

Suggested pages/routes (adapt to the PHP framework or existing application):

| Route | Access | Purpose |
| --- | --- | --- |
| `/login` | Guest | Sign in and sign out |
| `/dashboard` | Customer | Balance, activity and withdrawal form |
| `/withdrawals` | Customer | Submit and view own withdrawal requests |
| `/support` | Customer | Own support conversation and messages |
| `/admin` | Admin | Operations overview |
| `/admin/customers` | Admin | Search and inspect customer accounts |
| `/admin/funding` | Admin | Credit a selected customer account |
| `/admin/withdrawals` | Admin | Review and process payout requests |
| `/admin/support` | Admin | Inbox for customer conversations |

### Suggested data model

- `users`: id, name, email, password hash, role, status, created_at.
- `accounts`: id, user_id, currency, balance_minor, status. Store currency in minor units (kobo) as an integer; never use floating point for money.
- `bank_accounts`: id, user_id, bank_name, account_name, encrypted_account_number or provider token, created_at. Mask account numbers in customer-facing views.
- `ledger_entries`: id, account_id, type (`credit` / `debit`), amount_minor, reference, description, created_by, created_at. Append entries rather than editing past movements.
- `withdrawal_requests`: id, user_id, account_id, amount_minor, destination snapshot/token, status, admin_note, payout_reference, reviewed_by, reviewed_at, created_at.
- `support_conversations`: id, user_id, assigned_admin_id, status, last_message_at.
- `support_messages`: id, conversation_id, sender_id, body, read_at, created_at.
- `audit_logs`: actor_id, action, target_type, target_id, metadata, created_at.

### Important flows

**Manual funding:** Admin selects a customer and amount. In one database transaction, lock the account row, validate the amount and account status, add a credit ledger entry, update the cached balance, and write an audit log. Display the resulting entry in the customer's activity list.

**Withdrawal:** Customer selects or enters a verified bank destination and submits an amount. Validate ownership, available funds and limits on the server; reserve funds or otherwise prevent duplicate spending. Create a pending request. An admin verifies and handles payment outside the app, then records the outcome and payout reference. Use database transactions and idempotency keys for state changes.

**Support chat:** Persist every message and authorize access by conversation ownership/role. For a small initial PHP deployment, poll for new messages every few seconds; use SSE or WebSockets if true push delivery is required and supported by the hosting stack. The widget should display connection state, timestamps, unread count and message history.

## Security and production requirements

- Enforce customer/admin permissions on every server route; hiding UI is not authorization.
- Use PHP's password hashing APIs, secure session cookies, CSRF protection, output escaping, prepared statements, rate limits and login throttling.
- Validate all money amounts, bank details and state transitions on the server. Never accept a browser-supplied balance as authoritative.
- Encrypt sensitive bank data at rest, restrict staff access, and avoid logging full account numbers or secrets.
- Make funding and withdrawal actions auditable and idempotent. Reconcile ledger totals and account balances.
- Add approval controls and operational policies appropriate to the service before handling real funds.

## Files

- `index.html` — dashboard markup and preview content.
- `styles.css` — responsive visual design.
- `app.js` — role switch, chat widget and demo-only form feedback.

