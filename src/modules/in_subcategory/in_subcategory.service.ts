import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreateInSubcategoryDto } from './dto/create-in_subcategory.dto';
import { UpdateInSubcategoryDto } from './dto/update-in_subcategory.dto';
import { InjectModel } from '@nestjs/sequelize';
import { InSubcategory } from './entities/in_subcategory.entity';
import { SubCategory } from '../sub-category/entities/sub-category.entity';
import { successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';

@Injectable()
export class InSubcategoryService {
  constructor(
    @InjectModel(InSubcategory) private inSubCategoryRepository: typeof InSubcategory,
    @InjectModel(SubCategory) private subCategoryRepository: typeof SubCategory
  ) { }

  async addIsubCategory(createInSubcategoryDto: CreateInSubcategoryDto) {
    try {
      const exists = await this.subCategoryRepository.findByPk(createInSubcategoryDto.subcategory_guid);

      if (!exists) {
        throw new NotFoundException('messages.IN_SUBCATEGORY.SUBCATEGORY_NOT_FOUND');
      }

      const inSubCategory = await this.inSubCategoryRepository.create({
        ...createInSubcategoryDto,
      } as any);

      return successResponse(HttpStatuses.CREATED, inSubCategory, 'InSubCategory created successfully');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.IN_SUBCATEGORY.CREATING_ERROR');
    }
  }

  async updateInSubCategory(inSubCategory_guid: string, updateInSubCategory: UpdateInSubcategoryDto) {
    try {
      const InSubCategory = await this.inSubCategoryRepository.findByPk(inSubCategory_guid);

      if (!InSubCategory) {
        throw new NotFoundException('messages.IN_SUBCATEGORY.NOT_FOUND');
      }

      await InSubCategory.update({
        name: updateInSubCategory.name
      });
      await InSubCategory.reload();
      return successResponse(HttpStatuses.OK, InSubCategory, 'InSubCategory updated successfully');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.IN_SUBCATEGORY.UPDATING_ERROR');
    }
  }

  async deleteInSubCategory(inSubCategory_guid: string) {
    try {
      const InSubCategory = await this.inSubCategoryRepository.findByPk(inSubCategory_guid);

      if (!InSubCategory) {
        throw new NotFoundException('messages.IN_SUBCATEGORY.NOT_FOUND');
      }

      await InSubCategory.destroy();

      return successResponse(HttpStatuses.OK, null, 'InSubCategory deleted successfully');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.IN_SUBCATEGORY.DELETING_ERROR');
    }
  }
}