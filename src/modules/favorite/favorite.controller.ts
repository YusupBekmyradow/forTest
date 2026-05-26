import { Controller, Post, Param, ParseUUIDPipe, Query, Get, UseGuards } from '@nestjs/common';
import { FavoriteService } from './favorite.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUserGuid } from '../auth/decorators/get-user.decorator';
import { ApiHeader } from '@nestjs/swagger';

@Controller('favorite')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) { }

  @Post('/updatefavorite/:good_guid')
  @UseGuards(JwtAuthGuard)
  async updatefavorite(
    @Param('good_guid', ParseUUIDPipe) good_guid: string,
    @GetUserGuid() user_guid: string,
  ) {
    return this.favoriteService.updatefavorite(good_guid, user_guid);
  }


  @Get('userfavorite')
  @UseGuards(JwtAuthGuard)
  async userfavorite(
    @GetUserGuid() user_guid: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return this.favoriteService.userfavorite(user_guid, Number(page), Number(limit));
  }
}
