import { type MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';

import { CustomException } from 'src/utils/custom-exception';

export enum FriendshipFastExceptionCode {
  FEATURE_DISABLED = 'FEATURE_DISABLED',
  WORKSPACE_NOT_FOUND = 'WORKSPACE_NOT_FOUND',
  INVALID_REQUEST = 'INVALID_REQUEST',
  ENTITY_NOT_FOUND = 'ENTITY_NOT_FOUND',
  WEBHOOK_PROCESSING_ERROR = 'WEBHOOK_PROCESSING_ERROR',
}

const friendshipFastExceptionUserFriendlyMessages: Record<
  FriendshipFastExceptionCode,
  MessageDescriptor
> = {
  [FriendshipFastExceptionCode.FEATURE_DISABLED]: msg`Friendship Fast module is disabled for this workspace.`,
  [FriendshipFastExceptionCode.WORKSPACE_NOT_FOUND]: msg`Workspace not found.`,
  [FriendshipFastExceptionCode.INVALID_REQUEST]: msg`Invalid request.`,
  [FriendshipFastExceptionCode.ENTITY_NOT_FOUND]: msg`Entity not found.`,
  [FriendshipFastExceptionCode.WEBHOOK_PROCESSING_ERROR]: msg`Error processing webhook.`,
};

export class FriendshipFastException extends CustomException<FriendshipFastExceptionCode> {
  constructor(
    message: string,
    code: FriendshipFastExceptionCode,
    { userFriendlyMessage }: { userFriendlyMessage?: MessageDescriptor } = {},
  ) {
    super(message, code, {
      userFriendlyMessage:
        userFriendlyMessage ??
        friendshipFastExceptionUserFriendlyMessages[code],
    });
  }
}


