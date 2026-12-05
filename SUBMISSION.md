# Take Ownership — Build Challenge Submission

## Participant

- Lê Đình Bảo (solo participant; organizer allowed individual participation as reported by the participant)
- AWS re:Invent 2026 Watch & Build Party — Ho Chi Minh City
- Repository: https://github.com/DifnhBao/take-ownership

## Application URL and setup

- Store: http://localhost:5173
- Admin: http://localhost:5173/admin/products
- API documentation: http://localhost:8000/docs
- Local application; no public deployment or external service is required.

Prerequisites: Node.js 22.12+, Python 3.12, uv, and installed Google Chrome for Playwright. From the repository root:

```sh
npm install
npm run dev
```

A new database is populated automatically with the ten sample devices. Stop the running servers before executing `npm test`. Use `npm run seed` only when intentionally resetting all local products and orders. No additional credentials or configuration are required.

## Delivered scope

Searchable/filterable product catalog, condition grades, battery health, stock, product details, persistent cart, shipping calculation, checkout with order code, SQLite persistence, and admin product/order management.

## Extras implemented

1. Sort by price or battery health.
2. Persistent cart across refreshes.
3. Phone and email validation.
4. Product deletion with confirmation.
5. Order status updates with inventory restoration on cancellation (cancelled orders cannot be reopened).
6. Order lookup by phone number.
7. Admin overview: non-cancelled revenue including shipping, total order count, and low stock including sold-out products.
8. Device Comparison: compare up to three devices side by side by price, category, condition, battery and stock, preserving selections across catalog filters.

## Verification

- Latest recorded development run: 25 pytest + 22 Vitest + 2 Playwright = 49 passing tests; frontend build passed.
- Final release run: `npm test` and frontend production build passed on the source commit recorded below.
- Production npm audit: 0 vulnerabilities reported.
- Storefront reviewed visually by the participant. See the [verification report](agentworks-docs/deliver/unit-1/verification-report.md) for evidence and remaining manual checks.

## Development provenance

Kiro + AgentWorks (Lean, two parallel streams) was used for requirements, planning and initial full-stack implementation. The Kiro allowance was exhausted at 50/50 credits, with the integration checkpoint recorded at commit `243e35d`. At that point 31 unit tests passed and the purchase E2E was failing. Subsequent fixes, expanded tests, UI polish, comparison feature and release documentation were completed with ChatGPT assistance and local participant execution. No additional Kiro credits were used. The participant reported that the organizers allow lab completion later on the event day; eligibility of non-Kiro-assisted changes and scoring is subject to organizer rules. The comparison feature was added after the Kiro checkpoint.

## Limitations / unfinished verification

- No known failing automated tests in the final release run. A comprehensive manual walkthrough, all browser console checks, and a clean-clone install have not been independently documented. The application is intended for a local, single-owner lab, not a public production service; authentication and online payment are outside the requested scope.
- Python dependency deprecation warnings and development dependency audit findings were observed earlier; no claim of a full security audit is made.
- The final result is not claimed to have been produced entirely within the original 90 minutes or entirely with Kiro.

#AWSre:Invent2026Watch&Build Party-HoChiMinhCity
