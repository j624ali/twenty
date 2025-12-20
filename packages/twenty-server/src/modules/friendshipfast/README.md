# Friendship Fast Module

Custom business logic module for Friendship Fast, a shipping and procurement company. This module extends Twenty CRM with domain-specific functionality while maintaining compatibility with upstream updates.

## Module Structure

```
friendshipfast/
├── auto-naming/          # Logic for sequential ID generation (ORD-0001, etc.)
│   ├── friendshipfast-sequence.entity.ts # Database entity for tracking counters
│   ├── auto-naming.service.ts            # Atomic increment logic
│   └── auto-naming.module.ts             # Module for naming AND custom GraphQL resolvers
├── constants/
│   └── friendshipfast.constants.ts    # Shared constants (prefixes, secrets, log prefix)
├── controllers/
│   └── friendshipfast-webhook.controller.ts  # REST webhook endpoints
├── dtos/
│   └── woocommerce-order.dto.ts       # WooCommerce order webhook DTOs
├── exceptions/
│   ├── friendshipfast.exception.ts           # Custom exception class
│   └── friendshipfast-exception.filter.ts    # REST API exception filter
├── guards/
│   └── woocommerce-signature.guard.ts  # WooCommerce HMAC signature verification
├── jobs/
│   └── profit-calculator.job.ts       # Async job for profit calculations
├── listeners/
│   ├── invoice-expense.listener.ts    # Reacts to invoice/expense changes
│   └── opportunity-created.listener.ts # Reacts to opportunity creation
├── query-hooks/          # GraphQL API hooks (Organized by entity)
│   ├── opportunity/      # ORD-XXXX auto-naming and validation
│   ├── invoice/          # INV-XXXX auto-naming and validation
│   ├── package/          # PKG-XXXX auto-naming and validation
│   ├── shipment/         # SHP-XXXX auto-naming and validation
│   ├── expense/          # EXP-XXXX auto-naming and validation
│   └── friendshipfast-query-hook.module.ts
├── reports/              # Profit reporting logic
│   ├── dtos/
│   │   └── profit-report.dto.ts
│   ├── profit-report.resolver.ts
│   └── profit-report.service.ts
├── services/
│   ├── profit-calculator.service.ts   # Business logic for profit calculation
│   └── woocommerce-webhook.service.ts # Logic for WooCommerce order processing
├── types/
│   └── friendshipfast.types.ts        # Type definitions for custom entities
├── utils/
│   └── woocommerce.utils.ts           # Utility functions for WooCommerce
├── friendshipfast.module.ts           # Main module definition
└── README.md                          # This file
```

## Features

### 1. Sequential Auto-Naming
Automatically generates sequential, zero-padded identifiers for business entities:
- **Orders (Opportunities)**: `ORD-0001`
- **Invoices**: `INV-0001`
- **Packages**: `PKG-0001`
- **Shipments**: `SHP-0001`
- **Expenses**: `EXP-0001`

**Technical Details:**
- Uses an atomic `INSERT ... ON CONFLICT` query on the `friendshipFastSequence` table to ensure no duplicates in high-concurrency environments.
- 4-digit zero padding is applied to all IDs.
- Includes "Update Hooks" that prevent the UI from accidentally clearing auto-generated names.

### 2. Profit Calculation
Automatically recalculates Opportunity profit and margin when related Invoices or Expenses are created, updated, or deleted.

### 3. WooCommerce Webhook Integration
Receives webhooks from WooCommerce to automate order processing:
- **Signature Verification**: Uses HMAC SHA256 to verify webhook authenticity.
- **Company Creation**: Automatically finds or creates Companies based on customer email.
- **Order Automation**: Creates Opportunities (Orders) and Invoices from WooCommerce payloads.
- **Task Management**: Generates confirmation tasks for new orders.

### 4. Profit Reporting
Provides a visual dashboard for financial performance in the Friendship Fast settings:
- **Summary Cards**: Displays Total Revenue, Total Expenses, Total Profit, and Average Profit Margin for the last 12 months.
- **Monthly Trends**: A bar chart visualizing Revenue vs Expenses grouped by month.
- **Data Aggregation**: Uses a custom GraphQL resolver to aggregate Opportunity data with BigInt precision for currency values (micros).

## Patterns Used

### 1. Query Hooks (Pre/Post Query)

Use for **synchronous** modifications to GraphQL operations.

```typescript
@WorkspaceQueryHook(`invoice.createOne`)
export class InvoiceCreateOnePreQueryHook implements WorkspacePreQueryHookInstance {
  async execute(authContext, objectName, payload): Promise<CreateOneResolverArgs> {
    const generatedName = await this.autoNamingService.generateInvoiceName(workspaceId);
    payload.data.name = generatedName;
    return payload;
  }
}
```

### 2. Database Event Listeners

Use for **async reactions** to data changes.

```typescript
@OnDatabaseBatchEvent('invoice', DatabaseEventAction.CREATED)
@OnDatabaseBatchEvent('invoice', DatabaseEventAction.UPDATED)
async handleEvent(payload: WorkspaceEventBatch<...>): Promise<void> {
  // Trigger profit recalculation
}
```

### 3. Message Queue Jobs

Use for **expensive operations** that shouldn't block the request.

```typescript
@Processor({ queueName: MessageQueue.workflowQueue, scope: Scope.REQUEST })
export class ProfitCalculatorJob {
  @Process(ProfitCalculatorJob.name)
  async handle(data: ProfitCalculatorJobData): Promise<void> {
    await this.profitCalculatorService.calculate(data.workspaceId, data.opportunityId);
  }
}
```

### 4. Request Guards

Use for **security and validation** before reaching controllers.

```typescript
@Injectable()
export class WooCommerceSignatureGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const signature = request.headers['x-wc-webhook-signature'];
    // Verify HMAC signature...
    return isValid;
  }
}
```

### 5. Custom GraphQL Resolvers

Use for **complex data retrieval or aggregation** that doesn't map directly to a single entity. Note: Custom resolvers must be part of a module reachable from `CoreEngineModule` (e.g., via `FriendshipFastQueryHookModule`) to be included in the GraphQL schema.

```typescript
@Resolver()
@UseGuards(WorkspaceAuthGuard, SettingsPermissionGuard(PermissionFlagType.WORKSPACE))
export class ProfitReportResolver {
  @Query(() => ProfitReportDTO)
  async friendshipFastProfitReport(...) { ... }
}
```

## Codebase Changes Map

### Files Modified in Core Twenty

| File | Change | Purpose |
|------|--------|---------|
| `engine/core-modules/message-queue/jobs.module.ts` | Import `FriendshipFastModule` | Register jobs |
| `engine/api/graphql/.../workspace-query-hook.module.ts` | Import `FriendshipFastQueryHookModule` | Register query hooks |
| `modules/modules.module.ts` | Import `FriendshipFastModule` | Register module |
| `database/typeorm/core/core.datasource.ts` | Added `modules/friendshipfast` path | Entity discovery |
| `database/typeorm/core/migrations/common/...` | Created `friendshipFastSequence` table | Database persistence |

### Files Modified in Frontend

| File | Change | Purpose |
|------|--------|---------|
| `twenty-shared/src/types/SettingsPath.ts` | Added `FriendshipFast` path | Settings route |
| `twenty-front/src/modules/app/components/SettingsRoutes.tsx` | Added route | Settings page routing |
| `twenty-front/src/modules/settings/hooks/useSettingsNavigationItems.tsx` | Added nav item | Settings navigation |
| `twenty-front/src/pages/settings/friendship-fast/SettingsFriendshipFast.tsx` | New file | Settings page (Auto-naming) |
| `twenty-front/src/pages/settings/friendship-fast/SettingsFriendshipFastReports.tsx` | New file | Profit reports page |
| `twenty-front/src/pages/settings/friendship-fast/graphql/queries/getProfitReport.ts` | New file | GraphQL query for reports |

## Merge Strategy

This module is designed for minimal merge conflicts with upstream Twenty:

1. **Isolated module** - Most code is in `modules/friendshipfast/`
2. **Additive changes only** - We only add imports/registrations to core files

**When merging upstream updates:**
1. Check `core.datasource.ts` for entity path removal.
2. Ensure query hook registrations remain in `workspace-query-hook.module.ts`.

## Development Commands

```bash
# Generate a new migration if entities change
npx nx run twenty-server:typeorm migration:generate src/database/typeorm/core/migrations/common/[name] -d src/database/typeorm/core/core.datasource.ts

# Run migrations
npx nx run twenty-server:database:migrate

# Lint and Typecheck
npx nx lint:changed twenty-server
npx nx typecheck twenty-server
```
