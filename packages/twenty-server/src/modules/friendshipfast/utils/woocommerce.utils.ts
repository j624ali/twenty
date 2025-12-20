export type WooLineItem = {
  id: number | null;
  name: string | null;
  product_id: number | null;
  quantity: number | null;
  subtotal: number;
  total: number;
  total_tax: number;
  sku: string | null;
  image_src: string | null;
};

export type WooShippingFee = {
  name: string | null;
  total: number;
  total_tax: number;
};

export type ParsedOrder = {
  order: {
    id: number | null;
    number: string | null;
    status: string | null;
    currency: string | null;
    total: number;
    total_tax: number;
    date_created: string | null;
    payment_method: string | null;
    payment_method_title: string | null;
    payment_url: string | null;
    admin_edit_url: string | null;
  };
  customer: {
    full_name: string;
    email: string | null;
    phone: string | null;
    company: string | null;
    address: Record<string, string | null>;
    shipping_address: Record<string, string | null>;
  };
  line_items: WooLineItem[];
  shipping_details: {
    method_title: string | null;
    method_id: string | null;
    total_shipping: number;
    fee_lines: WooShippingFee[];
    breakdown: any;
    derived_destination: string | null;
  };
  tax_lines: Array<{
    label: string | null;
    tax_total: number;
    rate_percent: string | null;
  }>;
  meta_data: Record<string, any>;
};

export function toNumber(value: unknown): number {
  if (value == null || value === '') return 0;

  const n = Number(value);

  return Number.isFinite(n) ? n : 0;
}

export function toCurrencyMicros(value: unknown): number {
  return Math.round(toNumber(value) * 1_000_000);
}

export function cleanPhoneNumber(phone: string | null | undefined): string {
  return phone ? String(phone).replace(/[^\d]/g, '') : '';
}

export function getCallingCode(country: string | null | undefined): string {
  const codes: Record<string, string> = {
    CA: '+1',
    US: '+1',
    GB: '+44',
    FR: '+33',
    DE: '+49',
    AU: '+61',
  };

  return codes[country || ''] || '+1';
}

export function ensureTrailingSlash(str: string | null | undefined): string {
  return str ? str.replace(/\/*$/, '') + '/' : '';
}

export function parseWooOrder(
  headers: Record<string, string>,
  body: any,
): ParsedOrder {
  const source = headers['x-wc-webhook-source'] || '';
  const base = ensureTrailingSlash(source);
  const billing = body?.billing || {};
  const shipping = body?.shipping || {};
  const fee_lines = Array.isArray(body?.fee_lines) ? body.fee_lines : [];
  const shipping_lines = Array.isArray(body?.shipping_lines)
    ? body.shipping_lines
    : [];
  const meta = Array.isArray(body?.meta_data) ? body.meta_data : [];

  const findMeta = (key: string) =>
    meta.find((m: any) => m?.key === key)?.value ?? null;

  return {
    order: {
      id: body?.id ?? null,
      number: body?.number ?? null,
      status: body?.status ?? null,
      currency: body?.currency ?? null,
      total: toNumber(body?.total),
      total_tax: toNumber(body?.total_tax),
      date_created: body?.date_created ?? null,
      payment_method: body?.payment_method ?? null,
      payment_method_title: body?.payment_method_title ?? null,
      payment_url: body?.payment_url ?? null,
      admin_edit_url: source
        ? `${base}wp-admin/post.php?post=${body?.id}&action=edit`
        : null,
    },
    customer: {
      full_name: `${billing.first_name || ''} ${billing.last_name || ''}`.trim(),
      email: billing.email ?? null,
      phone: billing.phone ?? null,
      company: billing.company ?? null,
      address: {
        addressStreet1: billing.address_1 ?? null,
        addressStreet2: billing.address_2 ?? null,
        addressCity: billing.city ?? null,
        addressState: billing.state ?? null,
        addressPostcode: billing.postcode ?? null,
        addressCountry: billing.country ?? null,
      },
      shipping_address: {
        addressStreet1: shipping.address_1 ?? null,
        addressStreet2: shipping.address_2 ?? null,
        addressCity: shipping.city ?? null,
        addressState: shipping.state ?? null,
        addressPostcode: shipping.postcode ?? null,
        addressCountry: shipping.country ?? null,
      },
    },
    line_items: (Array.isArray(body?.line_items) ? body.line_items : []).map(
      (item: any) => ({
        id: item.id ?? null,
        name: item.name ?? null,
        product_id: item.product_id ?? null,
        quantity: item.quantity ?? null,
        subtotal: toNumber(item.subtotal),
        total: toNumber(item.total),
        total_tax: toNumber(item.total_tax),
        sku: item.sku ?? null,
        image_src: item.image?.src ?? null,
      }),
    ),
    shipping_details: {
      method_title: shipping_lines[0]?.method_title ?? null,
      method_id: shipping_lines[0]?.method_id ?? null,
      total_shipping:
        toNumber(body?.shipping_total) + toNumber(body?.shipping_tax),
      fee_lines: fee_lines.map((fee: any) => ({
        name: fee.name ?? null,
        total: toNumber(fee.total),
        total_tax: toNumber(fee.total_tax),
      })),
      breakdown: findMeta('_ff_shipping_breakdown') || {},
      derived_destination:
        fee_lines[0]?.name?.split(' to ')[1] || shipping?.city || null,
    },
    tax_lines: (Array.isArray(body?.tax_lines) ? body.tax_lines : []).map(
      (tax: any) => ({
        label: tax.label ?? null,
        tax_total: toNumber(tax.tax_total),
        rate_percent: tax.rate_percent ?? null,
      }),
    ),
    meta_data: {
      source_type: findMeta('_wc_order_attribution_source_type'),
      session_entry: findMeta('_wc_order_attribution_session_entry'),
      is_vat_exempt: findMeta('is_vat_exempt'),
    },
  };
}

export function buildCompanyPayload(customer: ParsedOrder['customer']): any {
  const { address, shipping_address } = customer;

  const payload: any = {
    name: customer.full_name || customer.company || 'Unknown',
    companyName: customer.company || '',
    address: address,
    emails: { primaryEmail: customer.email || '' },
    phones: {
      primaryPhoneNumber: cleanPhoneNumber(customer.phone),
      primaryPhoneCallingCode: getCallingCode(address.addressCountry),
      primaryPhoneCountryCode: address.addressCountry || 'CA',
      additionalPhones: [],
    },
    customerType: [
      customer.company && String(customer.company).trim()
        ? 'BUSINESS'
        : 'RESIDENTIAL',
    ],
  };

  if (JSON.stringify(address) !== JSON.stringify(shipping_address)) {
    payload.shippingAddress = shipping_address;
  }

  return payload;
}

export function buildOpportunityName(parsed: ParsedOrder): string {
  const orderNum = parsed.order.number ? `#${parsed.order.number}` : '';
  const customerName =
    parsed.customer.full_name || parsed.customer.company || '';
  const destination =
    parsed.shipping_details.derived_destination ||
    parsed.customer.address.addressCity ||
    '';

  return [orderNum, customerName, destination].filter(Boolean).join(' — ');
}

export function buildOpportunityPayload(
  parsed: ParsedOrder,
  companyId?: string,
): any {
  const payload: any = {
    stage: ['NEW'],
    onlineOrder: true,
    name: buildOpportunityName(parsed),
    revenue: {
      amountMicros: toCurrencyMicros(parsed.order.total),
      currencyCode: parsed.order.currency || 'CAD',
    },
    urls: {
      primaryLinkLabel: 'Payment',
      primaryLinkUrl: parsed.order.payment_url || '',
      secondaryLinks: [
        { label: 'View Order', url: parsed.order.admin_edit_url || '' },
      ],
    },
  };

  if (companyId) {
    payload.companyId = companyId;
  }

  return payload;
}

