import { Controller, Get, Post, Body, Param, Delete, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { BasketService } from './basket.service';
import { CreateBasketDto } from './dto/create-basket.dto';
import { ApiBearerAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUserGuid } from '../auth/decorators/get-user.decorator';


@ApiTags('Basket')
@ApiBearerAuth('bearerAuth')
@Controller('basket')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })
export class BasketController {
  constructor(private readonly basketService: BasketService) { }

  @Post('shoot')
  @UseGuards(JwtAuthGuard)
  async shootBasket(
    @Body() dto: CreateBasketDto,
    @GetUserGuid() user_guid: string
  ) {
    return await this.basketService.shootBasket(dto, user_guid)
  }


  @Post('/decrement')
  @UseGuards(JwtAuthGuard)
  async decrementBasket(
    @Body() dto: CreateBasketDto,
    @GetUserGuid() user_guid: string) {
    return await this.basketService.decrementBasket(dto, user_guid);
  }

  @Get('/getBasket')
  @UseGuards(JwtAuthGuard)
  async getBasket(
    @GetUserGuid() user_guid: string
  ) {
    return await this.basketService.getBaskets(user_guid)
  }


  @Delete('/deleteGoods')
  @UseGuards(JwtAuthGuard)
  async removeItemFromBasket(
    @Body() dto: CreateBasketDto,
    @GetUserGuid() user_guid: string
  ) {
    return await this.basketService.removeItemFromBasket(dto, user_guid)
  }


  @Delete('/clearBasket')
  @UseGuards(JwtAuthGuard)
  async clearUserBasket(
    @GetUserGuid() user_guid: string
  ) {
    return await this.basketService.clearUserBasket(user_guid)
  }
}
