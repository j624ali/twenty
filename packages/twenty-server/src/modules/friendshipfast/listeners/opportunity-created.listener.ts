import { Injectable, Logger } from '@nestjs/common';

import { type ObjectRecordCreateEvent } from 'twenty-shared/database-events';

import { OnDatabaseBatchEvent } from 'src/engine/api/graphql/graphql-query-runner/decorators/on-database-batch-event.decorator';
import { DatabaseEventAction } from 'src/engine/api/graphql/graphql-query-runner/enums/database-event-action';
import { WorkspaceEventBatch } from 'src/engine/workspace-event-emitter/types/workspace-event-batch.type';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';

@Injectable()
export class OpportunityCreatedListener {
  private readonly logger = new Logger(OpportunityCreatedListener.name);

  constructor() {}

  @OnDatabaseBatchEvent('opportunity', DatabaseEventAction.CREATED)
  async handleCreated(
    payload: WorkspaceEventBatch<ObjectRecordCreateEvent>,
  ): Promise<void> {
    for (const event of payload.events) {
      this.logger.log(
        `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Listener: Record ${event.recordId} created in DB.`,
      );
    }
  }
}
