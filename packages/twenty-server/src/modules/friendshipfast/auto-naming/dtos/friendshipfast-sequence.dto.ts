import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType('FriendshipFastSequenceDTO')
export class FriendshipFastSequenceDTO {
  @Field(() => String)
  id: string;

  @Field(() => String)
  entityType: string;

  @Field(() => Number)
  currentValue: number;
}

