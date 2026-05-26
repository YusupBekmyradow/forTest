import { Controller, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { InSubcategoryService } from './in_subcategory.service';
import { CreateInSubcategoryDto } from './dto/create-in_subcategory.dto';
import { UpdateInSubcategoryDto } from './dto/update-in_subcategory.dto';
import { ApiBearerAuth, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRoleGuard } from 'src/guards/admin.guard';

@Controller('in-subcategory')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })
export class InSubcategoryController {
  constructor(private readonly inSubcategoryService: InSubcategoryService) { }



  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Post('/addIsubCategory')
  async create(
    @Body() createInSubcategoryDto: CreateInSubcategoryDto) {
    return this.inSubcategoryService.addIsubCategory(createInSubcategoryDto);
  }


  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Patch(':inSubCategory_guid')
  async update(
    @Param('inSubCategory_guid', ParseUUIDPipe) inSubCategory_guid: string,
    @Body() updateInSubcategoryDto: UpdateInSubcategoryDto) {
    return this.inSubcategoryService.updateInSubCategory(inSubCategory_guid, updateInSubcategoryDto);
  }

  
  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @ApiBearerAuth('bearerAuth')
  @Delete(':inSubCategory_guid')
  async remove(
    @Param('inSubCategory_guid', ParseUUIDPipe) inSubCategory_guid: string) {
    return this.inSubcategoryService.deleteInSubCategory(inSubCategory_guid);
  }
}
