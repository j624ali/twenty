import {
  IsArray,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class WooCommerceBillingDto {
  @IsOptional() @IsString() first_name?: string;
  @IsOptional() @IsString() last_name?: string;
  @IsOptional() @IsString() company?: string;
  @IsOptional() @IsString() address_1?: string;
  @IsOptional() @IsString() address_2?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() state?: string;
  @IsOptional() @IsString() postcode?: string;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() phone?: string;
}

export class WooCommerceShippingDto {
  @IsOptional() @IsString() first_name?: string;
  @IsOptional() @IsString() last_name?: string;
  @IsOptional() @IsString() company?: string;
  @IsOptional() @IsString() address_1?: string;
  @IsOptional() @IsString() address_2?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() state?: string;
  @IsOptional() @IsString() postcode?: string;
  @IsOptional() @IsString() country?: string;
}

export class WooCommerceOrderDto {
  @IsOptional() @IsNumber() id?: number;
  @IsOptional() @IsString() number?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() total?: string;
  @IsOptional() @IsString() total_tax?: string;
  @IsOptional() @IsString() date_created?: string;
  @IsOptional() @IsString() payment_method?: string;
  @IsOptional() @IsString() payment_method_title?: string;
  @IsOptional() @IsString() payment_url?: string;

  @IsOptional() @IsObject() billing?: WooCommerceBillingDto;

  @IsOptional() @IsObject() shipping?: WooCommerceShippingDto;

  @IsOptional() @IsArray() line_items?: any[];

  @IsOptional() @IsArray() shipping_lines?: any[];

  @IsOptional() @IsArray() fee_lines?: any[];

  @IsOptional() @IsArray() meta_data?: any[];
}

