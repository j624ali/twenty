import { Injectable, Logger } from '@nestjs/common';

import {
    type ObjectRecordCreateEvent,
    type ObjectRecordDeleteEvent,
    type ObjectRecordUpdateEvent,
} from 'twenty-shared/database-events';

import { OnDatabaseBatchEvent } from 'src/engine/api/graphql/graphql-query-runner/decorators/on-database-batch-event.decorator';
import { DatabaseEventAction } from 'src/engine/api/graphql/graphql-query-runner/enums/database-event-action';
import { InjectMessageQueue } from 'src/engine/core-modules/message-queue/decorators/message-queue.decorator';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { MessageQueueService } from 'src/engine/core-modules/message-queue/services/message-queue.service';
import { WorkspaceEventBatch } from 'src/engine/workspace-event-emitter/types/workspace-event-batch.type';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';
import {
    ProfitCalculatorJob,
    type ProfitCalculatorJobData,
} from 'src/modules/friendshipfast/jobs/profit-calculator.job';

type EventProperties = {
  after?: { orderId?: string };
  before?: { orderId?: string };
};

@Injectable()
export class InvoiceExpenseListener {
  private readonly logger = new Logger(InvoiceExpenseListener.name);

  constructor(
    @InjectMessageQueue(MessageQueue.workflowQueue)
    private readonly messageQueueService: MessageQueueService,
  ) {}

  @OnDatabaseBatchEvent('invoice', DatabaseEventAction.CREATED)
  @OnDatabaseBatchEvent('invoice', DatabaseEventAction.UPDATED)
  @OnDatabaseBatchEvent('invoice', DatabaseEventAction.DELETED)
  @OnDatabaseBatchEvent('expense', DatabaseEventAction.CREATED)
  @OnDatabaseBatchEvent('expense', DatabaseEventAction.UPDATED)
  @OnDatabaseBatchEvent('expense', DatabaseEventAction.DELETED)
  async handleEvent(
    payload: WorkspaceEventBatch<
      ObjectRecordCreateEvent | ObjectRecordUpdateEvent | ObjectRecordDeleteEvent
    >,
  ): Promise<void> {
    const workspaceId = payload.workspaceId;

    // Collect unique opportunity IDs from all events in the batch
    const opportunityIds = new Set<string>();

    for (const event of payload.events) {
      const properties = event.properties as EventProperties;
      const orderId = properties.after?.orderId || properties.before?.orderId;

      if (orderId) {
        opportunityIds.add(orderId);
      }
    }

    // Queue one job per unique opportunity (deduplication within batch)
    for (const opportunityId of opportunityIds) {
      this.logger.log(
        `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} ${payload.objectMetadata.nameSingular} changes detected. Queueing profit calculation for Opportunity ${opportunityId}`,
      );

      await this.messageQueueService.add<ProfitCalculatorJobData>(
        ProfitCalculatorJob.name,
        {
          workspaceId,
          opportunityId,
        },
        { retryLimit: 3 },
      );
    }
  }
}
