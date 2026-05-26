import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseUUIDPipe, UseInterceptors, UploadedFiles, UseGuards, } from '@nestjs/common';
import { GoodsService } from './goods.service';
import { CreateGoodDto } from './dto/create-good.dto';
import { UpdateGoodDto } from './dto/update-good.dto';
import { ApiBearerAuth, ApiConsumes, ApiHeader } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CategoryService } from '../category/category.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRoleGuard } from 'src/guards/admin.guard';
import { GetUserGuid } from '../auth/decorators/get-user.decorator';
import { LanguageInterceptor } from 'src/interceptors/language.interceptor';

@Controller('goods')
@UseInterceptors(LanguageInterceptor)
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })

export class GoodsController {
  constructor(private readonly goodsService: GoodsService,
    private readonly categoryService: CategoryService,
  ) { }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Post('/addGoods')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images_path', 10))
  async create(
    @Body() dto: CreateGoodDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return await this.goodsService.addGoods(dto, files)
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Patch('/updateGood/:guid')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images_path', 10))
  async update(
    @Param('guid') guid: string,
    @Body() updateGoodDto: UpdateGoodDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return await this.goodsService.updateGoods(guid, updateGoodDto, files)
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Delete('/deleteGood/:guid')
  async remove(
    @Param('guid', ParseUUIDPipe) guid: string
  ) {
    return await this.goodsService.deleteGood(guid)
  }


  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearerAuth')
  @Get('/getGoodsForCategory/:category_guid')
  async getGoodsForCategory(
    @Param('category_guid', ParseUUIDPipe) category_guid: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @GetUserGuid() user_guid: string,
    @Query('sortType') sortType?: 'default' | 'cheapest' | 'expensive',
  ) {
    return await this.goodsService.getGoodsForCategory(category_guid, Number(page), Number(limit), user_guid, sortType || 'default');
  }



  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearerAuth')
  @Get('/getGoodsforSubcategory/:subcategory_guid')
  async getGoodsForSubCategory(
    @Param('subcategory_guid', ParseUUIDPipe) subcategory_guid: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @GetUserGuid() user_guid: string,
    @Query('sortType') sortType?: 'default' | 'cheapest' | 'expensive',
  ) {
    return await this.goodsService.getGoodsForSubCategory(subcategory_guid, Number(page), Number(limit), user_guid, sortType || 'default')
  }



  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearerAuth')
  @Get('/getGoodsForInSubCategory/:in_subcategory_guid')
  async getGoodsForinSubCategory(
    @Param('in_subcategory_guid', ParseUUIDPipe) in_subcategory_guid: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @GetUserGuid() user_guid: string,
    @Query('sortType') sortType?: 'default' | 'cheapest' | 'expensive',
  ) {
    return await this.goodsService.getGoodsForinSubCategory(in_subcategory_guid, Number(page), Number(limit), user_guid, sortType || 'default')
  }


  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearerAuth')
  @Get('/getGood/:goods_guid')
  async getGood(
    @Param('goods_guid', ParseUUIDPipe) guid: string,
    @GetUserGuid() user_guid: string,
  ) {
    return await this.goodsService.getOneGood(guid, user_guid)
  }



  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearerAuth')
  @Get('/goodsSearch')
  async goodsSearch(
    @Query('q') query: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @GetUserGuid() user_guid: string,
  ) {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      return await this.categoryService.getCategoryForHome(Number(page), Number(limit), user_guid)
    }
    return await this.goodsService.goodsSearch(query, Number(page), Number(limit), user_guid)
  }
}
