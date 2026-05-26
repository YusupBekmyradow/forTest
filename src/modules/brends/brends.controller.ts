import { Controller, Get, Post, Body, Param, Delete, UseInterceptors, UploadedFile, Query, UseGuards } from '@nestjs/common';
import { BrendsService } from './brends.service';
import { CreateBrendDto } from './dto/create-brend.dto';
import { ApiBearerAuth, ApiConsumes, ApiHeader, ApiHeaders, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRoleGuard } from 'src/guards/admin.guard';

@ApiTags('Brends')
@Controller('brends')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })
export class BrendsController {
  constructor(private readonly brendsService: BrendsService) { }

  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Post('/addBrend')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('images_path'))
  async create(
    @Body() createBrendDto: CreateBrendDto,
    @UploadedFile() file: Express.Multer.File
  ) {
    return this.brendsService.addBrend(createBrendDto, file);
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Delete('/:guid')
  async remove(
    @Param('guid') guid: string
  ) {
    return await this.brendsService.deleteBrend(guid)
  }


  @Get('/getBrends')
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 5,
  ) {
    return await this.brendsService.getBrends(Number(page), Number(limit))
  }

  
  @Get('/getGoodsForBrend')
  async getGoodsForBrend(
    @Query('brendName') brendName: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('sortType') sortType?: 'default' | 'cheapest' | 'expensive',
  ) {
    return await this.brendsService.getGoodsForBrend(brendName, Number(page), Number(limit), sortType || 'default')
  }
}