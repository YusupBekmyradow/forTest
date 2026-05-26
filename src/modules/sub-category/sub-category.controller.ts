import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { SubCategoryService } from './sub-category.service';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { ApiBearerAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRoleGuard } from 'src/guards/admin.guard';


@ApiTags('SubCategories')
@Controller('sub-category')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })

export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) { }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Post('/addSubcategory')
  async create(
    @Body() createSubCategoryDto: CreateSubCategoryDto) {
    return this.subCategoryService.addSubCategory(createSubCategoryDto);
  }

  
  @Get('/category/:category_guid')
  async getAll(
    @Param('category_guid', ParseUUIDPipe) category_guid: string
  ) {
    return this.subCategoryService.getSubCategory(category_guid);
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Patch(':subcategory_guid')
  async update(
    @Param('subcategory_guid', ParseUUIDPipe) guid: string,
    @Body() updateSubCategoryDto: UpdateSubCategoryDto
  ) {
    return this.subCategoryService.updateSubCategory(guid, updateSubCategoryDto)
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Delete(':subCategory_guid')
  async remove(
    @Param('subCategory_guid', ParseUUIDPipe) guid: string
  ) {
    return this.subCategoryService.deleteSubCategory(guid)
  }
}