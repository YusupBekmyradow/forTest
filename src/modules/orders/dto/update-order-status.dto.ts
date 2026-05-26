import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { OrderStatus } from 'src/enums/orderStatuses.enum';

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus, example: OrderStatus.CANCELLED })
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  declare status: OrderStatus;
}