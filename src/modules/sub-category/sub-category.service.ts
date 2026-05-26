import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { InjectModel } from '@nestjs/sequelize';
import { SubCategory } from './entities/sub-category.entity';
import { InSubcategory } from '../in_subcategory/entities/in_subcategory.entity';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';
import { Category } from '../category/entities/category.entity';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';


@Injectable()
export class SubCategoryService {
  constructor(
    @InjectModel(SubCategory) private subCategoryRepository: typeof SubCategory,
    @InjectModel(Category) private categoryRepository: typeof Category,
  ) { }

  async addSubCategory(createSubCategoryDto: CreateSubCategoryDto) {
    try {
      const exists = await this.categoryRepository.findByPk(
        createSubCategoryDto.category_guid)

      if (!exists) {
        throw new NotFoundException('messages.SUBCATEGORY.CATEGORY_NOT_FOUND');
      }
      const subCategory = await this.subCategoryRepository.create({
        name: createSubCategoryDto.name,
        category_guid: createSubCategoryDto.category_guid,
      } as any);

      return successResponse(HttpStatuses.CREATED, subCategory, 'Subcategory created successfully')
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.SUBCATEGORY.CREATING_ERROR');
    }
  }


  async getSubCategory(category_guid: string) {
    try {
      const exist = await this.categoryRepository.findByPk(category_guid);
      if (!exist) {
        throw new NotFoundException('messages.SUBCATEGORY.CATEGORY_NOT_FOUND');
      };

      const subCategory = await this.subCategoryRepository.findAll({
        where: { category_guid: category_guid },
        include: [
          {
            model: InSubcategory,
            as: 'inSubcategories',
            attributes: ['name', 'guid']
          }
        ],
      });

      return successResponse(HttpStatuses.OK, subCategory, 'subcategory get successfully')
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.SUBCATEGORY.FETCHING_ERROR');
    }
  }

  async updateSubCategory(subcategory_guid: string, updateSubCategoryDto: UpdateSubCategoryDto) {
    try {
      const subCategory = await this.subCategoryRepository.findByPk(subcategory_guid)

      if (!subCategory) {
        throw new NotFoundException('messages.SUBCATEGORY.NOT_FOUND');
      }
      await subCategory.update({
        name: updateSubCategoryDto.name
      })

      return successResponse(HttpStatuses.OK, subCategory, 'subcategory updated succesfully')
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.SUBCATEGORY.UPDATING_ERROR');
    }
  }

  async deleteSubCategory(guid: string) {
    try {
      const subCategory = await this.subCategoryRepository.findByPk(guid);

      if (!subCategory) {
        throw new NotFoundException('messages.SUBCATEGORY.NOT_FOUND');
      }

      await subCategory.destroy();

      return successResponse(HttpStatuses.OK, null, ' Subcategory deleted succeessfuly');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.SUBCATEGORY.DELETING_ERROR');
    }
  }
}