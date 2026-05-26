import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Query, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ApiBearerAuth, ApiConsumes, ApiHeader, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRoleGuard } from 'src/guards/admin.guard';
import { GetUserGuid } from '../auth/decorators/get-user.decorator';

@ApiTags('Categories')
@Controller('category')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })

export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Post('/addCategory')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('icon_path'))
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.categoryService.addCategory(createCategoryDto, file);
  }



  @Get('/getAllCategory')
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return await this.categoryService.getAllCategory(Number(page), Number(limit))
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Patch(':guid')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('icon_path'))
  async update(
    @Param('guid') guid: string,
    @Body() updateCateggoryDto: UpdateCategoryDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.categoryService.updateCategory(guid, updateCateggoryDto, file)
  }

  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Delete(':guid')
  async remove(@Param('guid') guid: string) {
    return await this.categoryService.deleteCategory(guid)
  }



  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearerAuth')
  @Get('/getCategoryForHome')
  async getCategoryForHome(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @GetUserGuid() user_guid: string) {
    return await this.categoryService.getCategoryForHome(Number(page), Number(limit), user_guid);
  }

}