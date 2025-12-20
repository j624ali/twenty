import { Scope } from '@nestjs/common';

import { Process } from 'src/engine/core-modules/message-queue/decorators/process.decorator';
import { Processor } from 'src/engine/core-modules/message-queue/decorators/processor.decorator';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { ProfitCalculatorService } from 'src/modules/friendshipfast/services/profit-calculator.service';

export type ProfitCalculatorJobData = {
  workspaceId: string;
  opportunityId: string;
};

@Processor({
  queueName: MessageQueue.workflowQueue,
  scope: Scope.REQUEST,
})
export class ProfitCalculatorJob {
  constructor(
    private readonly profitCalculatorService: ProfitCalculatorService,
  ) {}

  @Process(ProfitCalculatorJob.name)
  async handle(data: ProfitCalculatorJobData): Promise<void> {
    await this.profitCalculatorService.calculate(
      data.workspaceId,
      data.opportunityId,
    );
  }
}



