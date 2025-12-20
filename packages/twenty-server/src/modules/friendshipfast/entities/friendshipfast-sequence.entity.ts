import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    PrimaryGeneratedColumn,
    Unique,
    UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'friendshipFastSequence', schema: 'core' })
@Unique('IDX_FRIENDSHIP_FAST_SEQUENCE_WORKSPACE_ID_ENTITY_TYPE', [
  'workspaceId',
  'entityType',
])
export class FriendshipFastSequenceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  @Index('IDX_FRIENDSHIP_FAST_SEQUENCE_WORKSPACE_ID')
  workspaceId: string;

  @Column()
  entityType: string;

  @Column({ type: 'integer', default: 0 })
  currentValue: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}


