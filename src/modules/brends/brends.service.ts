import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateBrendDto } from './dto/create-brend.dto';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Brend } from './entities/brend.entity';
import { ImageService } from '../upload/image.service';
import { Sequelize } from 'sequelize-typescript';
import { Category } from '../category/entities/category.entity';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';
import { Good } from '../goods/entities/good.entity';

@Injectable()
export class BrendsService {
  constructor(
    @InjectModel(Brend) private brendRepository: typeof Brend,
    @InjectModel(Category) private categoryRepository: typeof Category,
    private readonly imageService: ImageService,
    @InjectConnection() private sequelize: Sequelize,
    @InjectModel(Good) private goodsRepository: typeof Good
  ) { }


  async addBrend(createBrendDto: CreateBrendDto, file: Express.Multer.File) {
    const transaction = await this.sequelize.transaction();
    let path: string | null = null;
    try {
      const exist = await this.categoryRepository.findByPk(
        createBrendDto.category_guid, { transaction })
      if (!exist) {
        await transaction.rollback();
        throw new NotFoundException('messages.BREND.CATEGORY_NOT_FOUND');
      }

      if (file) {
        path = await this.imageService.saveAsWebp(file, 'brends');
      }

      const brend = await this.brendRepository.create({
        ...createBrendDto,
        images_path: path ? [path] : []
      } as any, { transaction })

      await transaction.commit();

      return successResponse(HttpStatuses.CREATED, brend, 'Brend created successfully')
    } catch (error: any) {
      await transaction.rollback();
      if (path) {
        await this.imageService.deleteFile(path);
      }
      throw new InternalServerErrorException('messages.BREND.CREATING_ERROR');
    }
  }



  async deleteBrend(guid: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const brend = await this.brendRepository.findByPk(guid, { transaction });
      if (!brend) {
        await transaction.rollback();
        throw new NotFoundException('messages.BREND.NOT_FOUND');
      }

      const pathToDelete = brend.images_path && brend.images_path.length > 0
        ? brend.images_path[0]
        : null;

      await brend.destroy({ transaction });

      await transaction.commit();

      if (pathToDelete) {
        await this.imageService.deleteFile(pathToDelete)
      }

      return successResponse(HttpStatuses.OK, null, 'Brend deleted successfully')
    } catch (error: any) {
      await transaction.rollback();
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.BREND.DELETING_ERROR');
    }
  }


  async getBrends(page: number = 1, limit: number = 5) {
    try {
      const offset = (page - 1) * limit;

      const { rows: categories, count: totalCategories } = await this.categoryRepository.findAndCountAll({
        limit,
        offset,
        distinct: true,
        attributes: ['guid', 'name', 'index_number'],
        order: [['index_number', 'ASC']],
        include: [
          {
            model: Brend,
            as: 'brends',
            attributes: ['guid', 'name', 'images_path'],
            required: false
          }
        ]
      });

      const totalPages = Math.ceil(totalCategories / limit)

      const response = {
        items: categories,
        meta: {
          totalCategories,
          itemsPerPage: limit,
          totalPages,
          currentPage: page
        }
      }

      return successResponse(HttpStatuses.OK, response, 'getBrends brought successfully')
    } catch (error) {
      throw new InternalServerErrorException('messages.BREND.FETCHING_ERROR');
    }
  }




  async getGoodsForBrend(brendName: string, page: number = 1, limit: number = 10,
    sortType: 'default' | 'cheapest' | 'expensive' = 'default'
  ) {
    try {
      const offset = (page - 1) * limit;

      let order: any = [['createdAt', 'DESC']];

      if (sortType === 'cheapest') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price, 0), price)'), 'ASC']];
      } else if (sortType === 'expensive') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price, 0), price)'), 'DESC']];
      }

      const { rows: goods, count: totalItems } = await this.goodsRepository.findAndCountAll({
        where: {
          name: brendName
        },
        limit,
        offset,
        order
      })

      const totalPages = Math.ceil(totalItems / limit)

      const response = {
        items: goods,
        meta: {
          totalItems,
          itemsPerPage: limit,
          totalPages,
          currentPage: page
        }
      }

      return successResponse(HttpStatuses.OK, response, 'Goods brought successfully by Brends')
    } catch (error: any) {
      throw new InternalServerErrorException('messages.BREND.GOODS_FETCHING_ERROR');
    }
  }
}

