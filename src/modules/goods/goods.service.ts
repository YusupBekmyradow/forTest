import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Good } from './entities/good.entity';
import { Category } from '../category/entities/category.entity';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';
import { SubCategory } from '../sub-category/entities/sub-category.entity';
import { InSubcategory } from '../in_subcategory/entities/in_subcategory.entity';
import { Op, Sequelize } from 'sequelize';
import { ImageService } from '../upload/image.service';
import { CreateGoodDto } from './dto/create-good.dto';
import { UpdateGoodDto } from './dto/update-good.dto';
import { Basket } from '../basket/entities/basket.entity';
import { Favorite } from '../favorite/entities/favorite.entity';

@Injectable()
export class GoodsService {
  constructor(
    @InjectModel(Good) private goodsRepository: typeof Good,
    @InjectModel(Category) private categoryRepository: typeof Category,
    @InjectModel(SubCategory) private subCategoryRepository: typeof SubCategory,
    @InjectModel(InSubcategory) private inSubCategoryRepository: typeof InSubcategory,
    @InjectModel(Basket) private basketRepository: typeof Basket,
    private readonly imageService: ImageService,
    @InjectConnection() private sequelize: Sequelize
  ) { }


  public getDynamicIncludes(user_guid?: string): any[] {
    const includes: any[] = [];
    if (user_guid) {
      includes.push(
        {
          model: Basket,
          as: 'baskets',
          where: { user_guid: user_guid },
          attributes: ['guid', 'get_goods_count'],
          required: false
        },
        {
          model: Favorite,
          as: 'favorites',
          where: { user_guid: user_guid },
          attributes: ['guid'],
          required: false
        }
      );
    }
    return includes;
  }

  async addGoods(dto: CreateGoodDto, files: Express.Multer.File[]) {
    const transaction = await this.sequelize.transaction();
    const uploadedPaths: string[] = [];
    try {
      if (files && files.length > 0) {
        for (const file of files) {
          const path = await this.imageService.saveAsWebp(file, 'goods');
          uploadedPaths.push(path)
        }
      }
      const maxIndex = await this.goodsRepository.max('index_number', { transaction });

      const goods = await this.goodsRepository.create({
        ...dto,
        index_number: (Number(maxIndex) || 0) + 1,
        images_path: uploadedPaths
      } as any, { transaction })

      const { search_text, ...response } = goods.toJSON();

      await transaction.commit();

      return successResponse(HttpStatuses.CREATED, response, 'Goods created succesfully')
    } catch (error: any) {
      await transaction.rollback();
      if (uploadedPaths.length > 0) {
        for (const path of uploadedPaths) {
          await this.imageService.deleteFile(path);
        }
      }
      throw new InternalServerErrorException('messages.GOODS.CREATING_ERROR');
    }
  }



  async updateGoods(guid: string, updateGoodDto: UpdateGoodDto, files: Express.Multer.File[]) {
    const transaction = await this.sequelize.transaction();
    const uploadedPaths: string[] = [];
    try {
      const good = await this.goodsRepository.findByPk(guid, { transaction });

      if (!good) {
        await transaction.rollback();
        throw new NotFoundException('messages.GOODS.NOT_FOUND');
      }
      const oldPaths = good.images_path || [];

      if (files && files.length > 0) {
        for (const file of files) {
          const path = await this.imageService.saveAsWebp(file, 'goods');
          uploadedPaths.push(path);
        }
      }

      await good.update({
        ...updateGoodDto,
        images_path: uploadedPaths.length > 0 ? uploadedPaths : oldPaths
      } as any, { transaction });

      await transaction.commit();

      if (uploadedPaths.length > 0 && oldPaths.length > 0) {
        for (const oldPath of oldPaths) {
          await this.imageService.deleteFile(oldPath);
        }
      }

      return successResponse(HttpStatuses.OK, good, 'Goods updated successfully');
    } catch (error: any) {
      await transaction.rollback();
      if (uploadedPaths.length > 0) {
        for (const path of uploadedPaths) {
          await this.imageService.deleteFile(path)
        }
      }
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.GOODS.UPDATING_ERROR');
    }
  }


  async deleteGood(guid: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const good = await this.goodsRepository.findByPk(guid, { transaction });
      if (!good) {
        await transaction.rollback();
        throw new NotFoundException('messages.GOODS.NOT_FOUND');
      }

      const pathToDelete = good.images_path || [];

      await good.destroy({ transaction });

      await transaction.commit();

      if (pathToDelete.length > 0) {
        for (const path of pathToDelete) {
          await this.imageService.deleteFile(path)
        }
      }


      return successResponse(HttpStatuses.OK, null, 'Good deleted successfully')
    } catch (error: any) {
      await transaction.rollback();
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.GOODS.DELETING_ERROR');
    }
  }



  async getGoodsForCategory(category_guid: string, page: number = 1, limit: number = 10, user_guid?: string,
    sortType: 'default' | 'cheapest' | 'expensive' = 'default'
  ) {
    try {
      const offset = (page - 1) * limit

      const exist = await this.categoryRepository.findByPk(category_guid);
      if (!exist) {
        throw new NotFoundException('messages.GOODS.CATEGORY_NOT_FOUND');
      }

      let order: any = [['guid', 'DESC']];

      if (sortType === 'cheapest') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price, 0), price)'), 'ASC']];
      } else if (sortType === 'expensive') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price, 0), price)'), 'DESC']];
      }

      const { rows: servises, count: totalItems } = await this.goodsRepository.findAndCountAll({
        where: {
          is_enabled: true,
          category_guid: category_guid
        },
        attributes: [
          'guid',
          'name',
          'images_path',
          'description',
          'price',
          'discount_price',
          'goods_reduce'
        ],
        limit,
        offset,
        order,
        include: this.getDynamicIncludes(user_guid)
      });

      const subcategory = await this.subCategoryRepository.findAll({
        where: { category_guid: category_guid },
      })

      const totalPages = Math.ceil(totalItems / limit);

      const response = {
        items: servises,
        subCategory: subcategory,
        meta: {
          totalItems,
          itemsPerPage: limit,
          totalPages,
          currentPage: page,
        }
      }

      return successResponse(HttpStatuses.OK, response, 'Goods get succesfully for Category');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.GOODS.FETCHING_ERROR');
    }
  }



  async getGoodsForSubCategory(subcategory_guid: string, page: number = 1, limit: number = 10, user_guid?: string,
    sortType: 'default' | 'cheapest' | 'expensive' = 'default'
  ) {
    try {
      const offset = (page - 1) * limit;

      const exist = await this.subCategoryRepository.findByPk(subcategory_guid);
      if (!exist) {
        throw new NotFoundException('messages.GOODS.SUBCATEGORY_NOT_FOUND');
      }

      let order: any = [['guid', 'DESC']];

      if (sortType === 'cheapest') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price, 0), price)'), 'ASC']];
      } else if (sortType === 'expensive') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price,0), price)'), 'DESC']];
      }

      const { rows: subCategory, count: totalItems } = await this.goodsRepository.findAndCountAll({
        where: {
          is_enabled: true,
          subcategory_guid: subcategory_guid
        },
        attributes: [
          'guid',
          'name',
          'images_path',
          'description',
          'price',
          'discount_price',
          'goods_reduce'
        ],
        limit: limit,
        offset: offset,
        order,
        include: this.getDynamicIncludes(user_guid)
      })


      const inSubcategory = await this.inSubCategoryRepository.findAll({
        where: { subcategory_guid: subcategory_guid }
      })

      const totalPages = Math.ceil(totalItems / limit);

      const response = {
        items: subCategory,
        inSubcategory: inSubcategory,
        meta: {
          totalItems,
          ItemsPerPage: limit,
          totalPages,
          currentPage: page
        }
      }

      return successResponse(HttpStatuses.OK, response, 'Get goods for subcategory');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.GOODS.FETCHING_ERROR');
    }
  }



  async getGoodsForinSubCategory(in_subcategory_guid: string, page: number = 1, limit: number = 10, user_guid?: string,
    sortType: 'default' | 'cheapest' | 'expensive' = 'default') {
    try {
      const offset = (page - 1) * limit;
      const exist = await this.inSubCategoryRepository.findByPk(in_subcategory_guid)
      if (!exist) {
        throw new NotFoundException('messages.GOODS.IN_SUBCATEGORY_NOT_FOUND');
      }

      let order: any = [['guid', 'DESC']];

      if (sortType === 'cheapest') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price, 0), price)'), 'ASC']];
      } else if (sortType === 'expensive') {
        order = [[Sequelize.literal('COALESCE(NULLIF(discount_price,0), price)'), 'DESC']];
      }

      const { rows: InSubcategory, count: totalItems } = await this.goodsRepository.findAndCountAll({
        where: {
          is_enabled: true,
          in_subcategory_guid: in_subcategory_guid
        },
        attributes: [
          'guid',
          'name',
          'images_path',
          'description',
          'price',
          'discount_price',
          'goods_reduce'
        ],
        limit: limit,
        offset: offset,
        order,
        include: this.getDynamicIncludes(user_guid)
      })

      const totalPages = Math.ceil(totalItems / limit);

      const response = {
        items: InSubcategory,
        meta: {
          totalItems,
          ItemsPerPage: limit,
          totalPages,
          currentPage: page
        }
      }

      return successResponse(HttpStatuses.OK, response, 'Goods get succeesfully for inSubCategory')
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.GOODS.FETCHING_ERROR');
    }
  }



  async getOneGood(guid: string, user_guid?: string) {
    try {
      const good = await this.goodsRepository.findOne({
        where: { guid: guid },
        attributes: [
          'guid', 'name', 'images_path', 'description',
          'price', 'discount_price', 'barcode', 'goods_code',
          'goods_count', 'goods_reduce', 'category_guid'
        ],
        include: this.getDynamicIncludes(user_guid)
      });

      if (!good) {
        throw new NotFoundException('messages.GOODS.NOT_FOUND');
      }

      const totalInCategory = await this.goodsRepository.count({
        where: { category_guid: good.category_guid }
      });

      const randoms = Math.floor(Math.random() * Math.max(0, totalInCategory - 4));

      const SimilarGoods = await this.goodsRepository.findAll({
        where: {
          category_guid: good.category_guid,
          guid: { [Op.ne]: guid }
        },
        attributes: [
          'guid',
          'name',
          'images_path',
          'description',
          'price',
          'discount_price',
          'goods_reduce'
        ],
        offset: randoms,
        limit: 4,
        include: this.getDynamicIncludes(user_guid)
      })

      const response = {
        Good: good,
        SimilarGoods: SimilarGoods
      }

      return successResponse(HttpStatuses.OK, response, 'Good get successfully')
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.GOODS.FETCHING_ERROR');
    }
  }


  async goodsSearch(query: string, page: number = 1, limit: number = 10, user_guid?: string) {
    try {
      const offset = (page - 1) * limit;

      const cleanQuery = query.toLowerCase()
        .replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ö/g, 'o')
        .replace(/ü/g, 'u').replace(/ğ/g, 'g').replace(/ı/g, 'i')
        .replace(/ý/g, 'y').replace(/ň/g, 'n').replace(/ä/g, 'a');

      const { rows: items, count: totalItems } = await this.goodsRepository.findAndCountAll({
        where: {
          [Op.or]: [
            Sequelize.literal(`"search_text" % ${cleanQuery}`),
            { search_text: { [Op.iLike]: `%${cleanQuery}%` } }
          ]
        },
        attributes: [
          'guid',
          'name',
          'images_path',
          'description',
          'price',
          'discount_price',
          'goods_reduce',
          [Sequelize.literal(`similarity("search_text", :searchQuery)`), 'score']
        ],
        replacements: { searchQuery: cleanQuery },
        order: [[Sequelize.literal('score'), 'DESC']],
        limit,
        offset,
        include: this.getDynamicIncludes(user_guid)
      })

      const totalPages = Math.ceil(totalItems / limit);


      const response = {
        items: items,
        meta: {
          totalItems,
          ItemsPerPage: limit,
          totalPages,
          currentPage: page
        }
      }


      return successResponse(HttpStatuses.OK, response, 'Search found successfully');
    } catch (error: any) {
      throw new InternalServerErrorException('messages.GOODS.FETCHING_ERROR');
    }
  }

}
