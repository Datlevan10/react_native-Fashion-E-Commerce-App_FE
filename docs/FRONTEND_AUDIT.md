# Frontend audit follow-up

## Branding and safe migration plan

- Screen files and route names were not moved or renamed in this pass. Root and nested navigation registrations remain in place so existing customer/admin/staff paths do not change as display branding is cleaned up.
- The API method definitions are split into domain service modules under `src/features/<domain>/services/`. Existing screens keep their current `ApiService` imports through a compatibility façade, so this service migration does not change endpoint paths or screen routes. Future screen migrations can replace the façade with a feature service one domain at a time.
- ZaloPay client-side URL opening and status-query coordination live with the payment feature service.
- User-facing labels now use `Fashion E-Commerce App`; backend-provided store names remain data-driven. An unused third-party retailer logo and incorrect store-name aliases were removed. No fashion catalog data was invented.
- The original Expo app identifiers conflict with the committed native project identifiers. The Expo values were restored to their original committed values; native application IDs were left unchanged. Confirm the current App Store and Google Play records before reconciling them.
- The new deep-link scheme is `fashion-e-commerce-app`. Existing `computer-store` and `happyfield` aliases remain enabled until the payment provider/backend callback configuration and existing install base are confirmed. Remove the aliases after the callback migration is verified.
- Feature screen/hooks folders remain an incremental migration: keep route names stable, move one screen group at a time behind compatibility exports, and run the route registration test after each screen migration. Current route screens remain under `src/screens/` to preserve their paths and imports.

## Current frontend structure

- `src/app/` owns startup/session restoration and top-level app composition.
- `src/navigation/` owns the root navigator, nested admin navigation, and deep-link configuration. Route screen names are unchanged.
- `src/api/` owns the shared Axios client and a small compatibility façade; endpoint implementations are not duplicated there.
- `src/api/errors.js` normalizes status, field errors, timeout, cancellation, and network-failure metadata while preserving the original Axios response for existing screens.
- `src/features/<domain>/services/` owns domain endpoint paths and HTTP requests. Existing screens/components still import the façade until their screen-level migration.
- `src/components/`, `src/screens/`, `src/utils/`, and `src/styles/` retain their existing responsibilities. Screen files were not moved in this pass to avoid changing route import paths.
- `tests/` contains pure session/commerce checks, route-registration checks, and a purchase-payload journey check. They do not mount the React Native app or call a live backend.
- No inactivity logout timer is used; startup and request handling follow stored access-token expiry and refresh behavior.

## Frontend changes in this pass

Authentication now selects the active customer/staff/admin token by `user_type`, refreshes through the matching role endpoint, retries a failed request once, and clears the active session after refresh failure. Axios has a shared 20-second timeout. Order creation uses one client-side in-flight guard and sends only selected cart detail IDs; “Buy now” first calls the same cart endpoint used by Add to Cart and then requires server-issued cart and detail IDs. Payment status is read from the backend on entry and when the app returns to foreground. Mock checkout and forgot-password screens and the ZaloPay test screen were removed from the customer route tree.

## Backend contracts the frontend currently depends on

These are inferred only from endpoint paths, payloads, and response fields already used by this frontend. They need confirmation against Laravel source/API documentation before release:

- Customer login: `POST /api/v1/customers/auth/login`; staff login: `/staffs/auth/login`; admin login: `/admins/auth/login`. The frontend expects `data.access_token`, `data.refresh_token`, `data.expires_in`, plus a role-specific ID (`id`, `staff_id`, or `admin_id`).
- Refresh: `POST /customers/auth/refresh-token`, `/staffs/auth/refresh-token`, or `/admins/auth/refresh-token` with `{ refresh_token }`. Response may be wrapped in `data`; the frontend expects `access_token`, optional rotated `refresh_token`, and optional `expires_in`.
- Cart add: `POST /carts` with `{ customer_id, product_id, quantity, color, size }`. Cart lookup: `GET /carts/not-ordered-carts/customer/{customerId}` and detail lookup `GET /cart_details/customer/{customerId}/not-ordered-cart_details`. The Buy Now fallback matches a returned item by product, color, and size, so the server must return stable cart IDs and detail IDs.
- Order create: `POST /orders` with `cart_id`, `customer_id`, `payment_method`, `shipping_address`, `shipping_phone`, and selected `cart_detail_ids`; optional `notes`. ZaloPay creation is assumed to be part of this request because the existing frontend reads `payment_transaction.order_url` and `payment_transaction.app_trans_id` from its response. Prices and shipping charges must be calculated/validated on the server.
- Payment query: `POST /payments/zalopay/query` with `{ app_trans_id }`; the frontend expects status in `status` or `payment_status`. Final paid state must be supplied from verified provider callbacks/webhooks by the backend.
- Cart quantity update: `PUT /cart_details/{cartDetailId}` with `{ quantity }`; frontend currently recognizes `data.data.quantity`, `unit_price`, `total_price`, `stock_exceeded`, and `available_quantity`.

## Backend follow-up tasks

- Confirm role-specific refresh/logout contracts, refresh token rotation, expiry units, and revocation behavior. Add a server-side session revocation endpoint that consistently invalidates all roles.
- Confirm cart creation/merge semantics, product-variant inventory rules, stable ID fields, and response envelopes. Validate that a cart row cannot be ordered twice or after inventory changes.
- Make order creation idempotent (idempotency key or equivalent) and transactional. Return an order ID and payment transaction ID once; retries after ambiguous network failures must not create a second order.
- Confirm shipping pricing/method contract. The client removed its unsupported fixed shipping amounts; server pricing must be surfaced in the order response before payment.
- Ensure ZaloPay query status is read from a transaction persisted and verified by backend callback/webhook, with terminal states and pending-state semantics documented. Never trust client redirect parameters as proof of payment.
- Confirm response envelope/pagination schemas and standard error format. Provide cancelable pagination and inventory failures with field-level validation messages.
- Confirm HTTPS production hostname, CORS/network policy as relevant, deep-link callback and web/browser fallback contract, and required mobile return URL setup.

## Environment and release requirements

- `EXPO_PUBLIC_API_URL`: Laravel API origin without `/api/v1`; required at runtime/build. Use local HTTP only for a local development API and HTTPS for staging/production. The committed `.env.example` intentionally leaves the value blank.
- EAS environments must define `EXPO_PUBLIC_API_URL` for development, preview (staging), and production. Profiles rely on EAS-managed credentials; configure a production signing credential in EAS before release.
- Visible app branding is `Fashion E-Commerce App`. The original repository has conflicting identifiers: Expo config used `com.computer-store.ecommerce`, while checked-in iOS and Android native projects use `com.happyfield.ecommerce`. No store listing metadata is present to establish which is published. Both values remain in their original configuration locations; confirm the live App Store and Play listings before selecting one canonical ID.
- The new deep-link scheme is `fashion-e-commerce-app`. The previous `computer-store` and `happyfield` schemes remain registered as compatibility aliases until payment return configuration and existing installed-app links are verified with the backend/provider.

## Validation still required

- `npm test`, `npm run lint`, `npm run format:check`, `npm run typecheck`, and `npx expo config --type public` pass. `git diff --check` is clean.
- Android local compilation could not start because this machine has no Java runtime. Run `npm run build:android:release` with production EAS credentials; install the artifact and verify login/refresh, cart, COD, ZaloPay return/status, camera/photo flows, and tablet layouts.
- CocoaPods dependencies installed and `Podfile.lock` was generated. The unsigned local Xcode archive did not complete: the workspace was rejected by this Xcode environment, and building the project directly could not resolve CocoaPods Expo module maps. Run `npm run build:ios:archive` in EAS with an Apple distribution credential, then verify the archive in App Store Connect/TestFlight and repeat the purchase journey on a physical device.
- Store submission still needs verified privacy policy/support/terms/account deletion URLs, privacy nutrition disclosures, permission justification, store screenshots/listing assets, and final icon/splash review.

## Known limitations

- The repository does not contain Laravel source, so the contracts above are frontend evidence, not backend verification. The server must implement the listed guarantees before payment/order correctness can be claimed.
- Native signing credentials, actual API hosts, legal/privacy URLs, and provider callback configuration are external inputs and are not committed.
- Localization coverage, full service-domain extraction, broad responsive/accessibility review, all screen route migration, full API cancellation, and complete platform permission/SDK disclosure audit remain follow-up work.
- Native signed release builds and physical-device purchase journeys are not verified in this environment. The current tests exercise pure helpers and static route registration; they do not call a live Laravel API or provider sandbox.
- `npm install` reports 39 dependency vulnerabilities (1 low, 11 moderate, 24 high, 3 critical); no blanket audit fix was applied because that can introduce breaking dependency upgrades.
