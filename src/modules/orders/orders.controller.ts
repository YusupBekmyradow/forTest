import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ApiBearerAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRoleGuard } from 'src/guards/admin.guard';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { GetUserGuid } from '../auth/decorators/get-user.decorator';

@ApiTags('Order')
@ApiBearerAuth('bearerAuth')
@Controller('orders')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) { }

  @Post('/checkout')
  @UseGuards(JwtAuthGuard)
  async checkout(@Body() dto: CreateOrderDto,
    @GetUserGuid() user_guid: string) {
    return await this.ordersService.checkout(user_guid, dto.address);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  async getHistory(
    @GetUserGuid() user_guid: string) {
    return await this.ordersService.getUserOrder(user_guid);
  }

  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @Get('admin/all')
  async getAllForAdmin(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('status') status: string
  ) {
    return await this.ordersService.getAllOrdersforAdmin(Number(page), Number(limit), status);
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @Patch('admin/update-status/:guid')
  async updateStatus(
    @Param('guid') guid: string,
    @Body() dto: UpdateOrderStatusDto
  ) {
    return await this.ordersService.updateOrderStatus(guid, dto.status);
  }
}
