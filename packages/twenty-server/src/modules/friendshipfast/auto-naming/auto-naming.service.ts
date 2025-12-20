import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';

import { WorkspaceActivationStatus } from 'twenty-shared/workspace';
import { DataSource, Repository } from 'typeorm';

import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { FriendshipFastSequenceEntity } from 'src/modules/friendshipfast/auto-naming/friendshipfast-sequence.entity';
import {
    type EntityType,
    FRIENDSHIPFAST_CONSTANTS,
} from 'src/modules/friendshipfast/constants/friendshipfast.constants';

@Injectable()
export class AutoNamingService {
  private readonly logger = new Logger(AutoNamingService.name);

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(WorkspaceEntity)
    private readonly workspaceRepository: Repository<WorkspaceEntity>,
    @InjectRepository(FriendshipFastSequenceEntity)
    private readonly friendshipFastSequenceRepository: Repository<FriendshipFastSequenceEntity>,
  ) {}

  async findAll(workspaceId: string): Promise<FriendshipFastSequenceEntity[]> {
    return this.friendshipFastSequenceRepository.find({
      where: { workspaceId },
      order: { entityType: 'ASC' },
    });
  }

  async upsertSequence(
    workspaceId: string,
    entityType: string,
    currentValue: number,
  ): Promise<FriendshipFastSequenceEntity> {
    const query = `
      INSERT INTO core."friendshipFastSequence" ("workspaceId", "entityType", "currentValue")
      VALUES ($1, $2, $3)
      ON CONFLICT ON CONSTRAINT "IDX_FRIENDSHIP_FAST_SEQUENCE_WORKSPACE_ID_ENTITY_TYPE"
      DO UPDATE SET "currentValue" = EXCLUDED."currentValue", "updatedAt" = now()
      RETURNING *
    `;

    const result = await this.dataSource.query(query, [
      workspaceId,
      entityType,
      currentValue,
    ]);

    return result[0];
  }

  async generateName(
    entityType: EntityType,
    workspaceId?: string,
  ): Promise<string> {
    const targetWorkspaceId = workspaceId ?? (await this.resolveWorkspaceId());
    const prefix = FRIENDSHIPFAST_CONSTANTS.ENTITY_PREFIXES[entityType];

    const query = `
      INSERT INTO core."friendshipFastSequence" ("workspaceId", "entityType", "currentValue")
      VALUES ($1, $2, 1)
      ON CONFLICT ON CONSTRAINT "IDX_FRIENDSHIP_FAST_SEQUENCE_WORKSPACE_ID_ENTITY_TYPE"
      DO UPDATE SET "currentValue" = "friendshipFastSequence"."currentValue" + 1
      RETURNING "currentValue"
    `;

    const result = await this.dataSource.query(query, [
      targetWorkspaceId,
      entityType,
    ]);
    const nextValue = result[0].currentValue;
    const paddedValue = String(nextValue).padStart(4, '0');
    const name = `${prefix}-${paddedValue}`;

    this.logger.debug(
      `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Generated name for ${entityType} in workspace ${targetWorkspaceId}: ${name}`,
    );

    return name;
  }

  async resolveWorkspaceId(): Promise<string> {
    const workspace = await this.workspaceRepository.findOne({
      where: { activationStatus: WorkspaceActivationStatus.ACTIVE },
      order: { createdAt: 'ASC' },
    });

    if (!workspace) {
      throw new Error('No active workspace found');
    }

    return workspace.id;
  }

  async generateOpportunityName(workspaceId?: string): Promise<string> {
    return this.generateName('OPPORTUNITY', workspaceId);
  }

  async generateInvoiceName(workspaceId?: string): Promise<string> {
    return this.generateName('INVOICE', workspaceId);
  }

  async generateExpenseName(workspaceId?: string): Promise<string> {
    return this.generateName('EXPENSE', workspaceId);
  }

  async generatePackageName(workspaceId?: string): Promise<string> {
    return this.generateName('PACKAGE', workspaceId);
  }

  async generateShipmentName(workspaceId?: string): Promise<string> {
    return this.generateName('SHIPMENT', workspaceId);
  }
}
