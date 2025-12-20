import { Module } from '@nestjs/common';

import { FeatureFlagModule } from 'src/engine/core-modules/feature-flag/feature-flag.module';
import { PermissionsModule } from 'src/engine/metadata-modules/permissions/permissions.module';
import { GlobalWorkspaceDataSourceModule } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-datasource.module';
import { AutoNamingModule } from 'src/modules/friendshipfast/auto-naming/auto-naming.module';
import { ExpenseCreateOnePostQueryHook } from 'src/modules/friendshipfast/query-hooks/expense/expense-create-one.post-query.hook';
import { ExpenseCreateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/expense/expense-create-one.pre-query.hook';
import { ExpenseDeleteOnePostQueryHook } from 'src/modules/friendshipfast/query-hooks/expense/expense-delete-one.post-query.hook';
import { ExpenseUpdateOnePostQueryHook } from 'src/modules/friendshipfast/query-hooks/expense/expense-update-one.post-query.hook';
import { ExpenseUpdateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/expense/expense-update-one.pre-query.hook';
import { InvoiceCreateOnePostQueryHook } from 'src/modules/friendshipfast/query-hooks/invoice/invoice-create-one.post-query.hook';
import { InvoiceCreateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/invoice/invoice-create-one.pre-query.hook';
import { InvoiceDeleteOnePostQueryHook } from 'src/modules/friendshipfast/query-hooks/invoice/invoice-delete-one.post-query.hook';
import { InvoiceUpdateOnePostQueryHook } from 'src/modules/friendshipfast/query-hooks/invoice/invoice-update-one.post-query.hook';
import { InvoiceUpdateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/invoice/invoice-update-one.pre-query.hook';
import { OpportunityCreateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/opportunity/opportunity-create-one.pre-query.hook';
import { OpportunityUpdateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/opportunity/opportunity-update-one.pre-query.hook';
import { PackageCreateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/package/package-create-one.pre-query.hook';
import { PackageUpdateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/package/package-update-one.pre-query.hook';
import { ShipmentCreateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/shipment/shipment-create-one.pre-query.hook';
import { ShipmentUpdateOnePreQueryHook } from 'src/modules/friendshipfast/query-hooks/shipment/shipment-update-one.pre-query.hook';

import { ProfitCalculatorService } from 'src/modules/friendshipfast/services/profit-calculator.service';

@Module({
  imports: [
    FeatureFlagModule,
    AutoNamingModule,
    GlobalWorkspaceDataSourceModule,
    PermissionsModule,
  ],
  providers: [
    ProfitCalculatorService,
    OpportunityUpdateOnePreQueryHook,
    OpportunityCreateOnePreQueryHook,
    InvoiceCreateOnePreQueryHook,
    InvoiceUpdateOnePreQueryHook,
    InvoiceCreateOnePostQueryHook,
    InvoiceUpdateOnePostQueryHook,
    InvoiceDeleteOnePostQueryHook,
    PackageCreateOnePreQueryHook,
    PackageUpdateOnePreQueryHook,
    ShipmentCreateOnePreQueryHook,
    ShipmentUpdateOnePreQueryHook,
    ExpenseCreateOnePreQueryHook,
    ExpenseUpdateOnePreQueryHook,
    ExpenseCreateOnePostQueryHook,
    ExpenseUpdateOnePostQueryHook,
    ExpenseDeleteOnePostQueryHook,
  ],
})
export class FriendshipFastQueryHookModule {}
