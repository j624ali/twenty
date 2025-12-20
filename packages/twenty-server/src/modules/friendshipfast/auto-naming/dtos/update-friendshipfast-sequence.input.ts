import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

@InputType()
export class UpdateFriendshipFastSequenceInput {
  @Field(() => String)
  @IsNotEmpty()
  @IsString()
  entityType: string;

  @Field(() => Number)
  @IsInt()
  @Min(0)
  currentValue: number;
}

