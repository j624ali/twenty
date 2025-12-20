import { Module } from '@nestjs/common';

import { FeatureFlagModule } from 'src/engine/core-modules/feature-flag/feature-flag.module';
import { GlobalWorkspaceDataSourceModule } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-datasource.module';
import { AutoNamingModule } from 'src/modules/friendshipfast/auto-naming/auto-naming.module';
import { FriendshipFastWebhookController } from 'src/modules/friendshipfast/controllers/friendshipfast-webhook.controller';
import { WooCommerceSignatureGuard } from 'src/modules/friendshipfast/guards/woocommerce-signature.guard';
import { ProfitCalculatorJob } from 'src/modules/friendshipfast/jobs/profit-calculator.job';
import { InvoiceExpenseListener } from 'src/modules/friendshipfast/listeners/invoice-expense.listener';
import { OpportunityCreatedListener } from 'src/modules/friendshipfast/listeners/opportunity-created.listener';
import { FriendshipFastQueryHookModule } from 'src/modules/friendshipfast/query-hooks/friendshipfast-query-hook.module';
import { ProfitCalculatorService } from 'src/modules/friendshipfast/services/profit-calculator.service';
import { WooCommerceWebhookService } from 'src/modules/friendshipfast/services/woocommerce-webhook.service';

import { PermissionsModule } from 'src/engine/metadata-modules/permissions/permissions.module';

@Module({
  imports: [
    GlobalWorkspaceDataSourceModule,
    FriendshipFastQueryHookModule,
    FeatureFlagModule,
    AutoNamingModule,
    PermissionsModule,
  ],
  controllers: [FriendshipFastWebhookController],
  providers: [
    OpportunityCreatedListener,
    InvoiceExpenseListener,
    ProfitCalculatorService,
    ProfitCalculatorJob,
    WooCommerceWebhookService,
    WooCommerceSignatureGuard,
  ],
  exports: [ProfitCalculatorService, AutoNamingModule, FriendshipFastQueryHookModule],
})
// Trigger re-watch
export class FriendshipFastModule {}
