import {
    CanActivate,
    ExecutionContext,
    Injectable,
    Logger,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { Request } from 'express';

import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';

@Injectable()
export class WooCommerceSignatureGuard implements CanActivate {
  private readonly logger = new Logger(WooCommerceSignatureGuard.name);

  constructor() {}

  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { rawBody?: Buffer }>();
    const signature = request.headers['x-wc-webhook-signature'];

    if (typeof signature !== 'string') {
      this.logger.warn('Missing WooCommerce signature header');
      return false;
    }

    const secret = FRIENDSHIPFAST_CONSTANTS.WOOCOMMERCE_WEBHOOK_SECRET;

    if (!secret) {
      this.logger.error('WOOCOMMERCE_WEBHOOK_SECRET is not configured');

      return false;
    }

    const rawBody = request.rawBody;

    if (!rawBody) {
      this.logger.warn('Raw body not available for signature verification');

      return false;
    }

    const hmac = createHmac('sha256', secret);

    hmac.update(rawBody);

    const expectedSignature = hmac.digest('base64');

    try {
      const signatureBuffer = Buffer.from(signature);
      const expectedSignatureBuffer = Buffer.from(expectedSignature);

      if (signatureBuffer.length !== expectedSignatureBuffer.length) {
        return false;
      }

      return timingSafeEqual(signatureBuffer, expectedSignatureBuffer);
    } catch (error) {
      this.logger.warn('Signature verification failed', error);

      return false;
    }
  }
}

