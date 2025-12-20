import {
    type ArgumentsHost,
    Catch,
    type ExceptionFilter,
    HttpStatus,
} from '@nestjs/common';

import { type Response } from 'express';

import {
    FriendshipFastException,
    FriendshipFastExceptionCode,
} from 'src/modules/friendshipfast/exceptions/friendshipfast.exception';

@Catch(FriendshipFastException)
export class FriendshipFastExceptionFilter implements ExceptionFilter {
  catch(exception: FriendshipFastException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status = this.getHttpStatus(exception.code);

    response.status(status).json({
      statusCode: status,
      error: exception.code,
      message: exception.message,
    });
  }

  private getHttpStatus(code: FriendshipFastExceptionCode): number {
    switch (code) {
      case FriendshipFastExceptionCode.FEATURE_DISABLED:
        return HttpStatus.FORBIDDEN;
      case FriendshipFastExceptionCode.WORKSPACE_NOT_FOUND:
      case FriendshipFastExceptionCode.ENTITY_NOT_FOUND:
        return HttpStatus.NOT_FOUND;
      case FriendshipFastExceptionCode.INVALID_REQUEST:
        return HttpStatus.BAD_REQUEST;
      case FriendshipFastExceptionCode.WEBHOOK_PROCESSING_ERROR:
        return HttpStatus.INTERNAL_SERVER_ERROR;
      default:
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }
  }
}


