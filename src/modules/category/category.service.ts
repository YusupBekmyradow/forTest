import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Category } from './entities/category.entity';
import { ImageService } from '../upload/image.service';
import { Sequelize } from 'sequelize-typescript';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';
import { Good } from '../goods/entities/good.entity';
import { GoodsService } from '../goods/goods.service';

@Injectable()
export class CategoryService {
    constructor(
        @InjectModel(Category) private categoryRepository: typeof Category,
        @InjectModel(Good) private goodsRepository: typeof Good,
        private readonly imageService: ImageService,
        private readonly goodsService: GoodsService,
        @InjectConnection() private sequelize: Sequelize
    ) { }

    async addCategory(createCategoryDto: CreateCategoryDto, file: Express.Multer.File) {
        const transaction = await this.sequelize.transaction();
        let path: string | null = null;
        try {
            if (file) {
                path = await this.imageService.saveAsWebp(file, 'categories');
            }

            const max_index = await this.categoryRepository.max('index_number', { transaction }) as number;

            const category = await this.categoryRepository.create({
                name: createCategoryDto.name,
                index_number: (Number(max_index) || 0) + 1,
                icon_path: path ? [path] : []
            } as any, { transaction })

            await transaction.commit();

            return successResponse(HttpStatuses.CREATED, category, 'Category create successfully')
        } catch (error: any) {

            await transaction.rollback();

            if (path) {
                await this.imageService.deleteFile(path);
            }
            throw new InternalServerErrorException('messages.CATEGORY.CREATING_ERROR');
        }
    }



    async getAllCategory(page: number = 1, limit: number = 10) {
        try {
            const offset = (page - 1) * limit;

            const { rows: categories, count: totalItems } = await this.categoryRepository.findAndCountAll({
                limit: limit,
                offset: offset,
                order: [['index_number', 'ASC']],
                distinct: true
            })

            const totalPages = Math.ceil(totalItems / limit);

            const response = {
                items: categories,
                meta: {
                    totalItems,
                    itemsPerPage: limit,
                    totalPages,
                    currentPage: page,
                }
            };
            return successResponse(HttpStatuses.OK, response, 'Category fetched successfull')
        } catch (error: any) {
            throw new InternalServerErrorException('messages.CATEGORY.FETCHING_ERROR');
        }
    }

    async updateCategory(guid: string, updateCategoryDto: UpdateCategoryDto, file: Express.Multer.File) {
        const transaction = await this.sequelize.transaction();
        let path: string | null = null;
        try {
            const category = await this.categoryRepository.findByPk(guid, { transaction });

            if (!category) {
                await transaction.rollback();
                throw new NotFoundException('messages.CATEGORY.NOT_FOUND');
            }

            const oldPath = category.icon_path && category.icon_path.length > 0 ? category.icon_path[0] : null;

            if (file) {
                path = await this.imageService.saveAsWebp(file, 'categories');
            }


            await category.update({
                name: updateCategoryDto.name,
                icon_path: path ? [path] : category.icon_path
            }, { transaction })

            await transaction.commit();

            if (file && oldPath) {
                await this.imageService.deleteFile(oldPath);
            }
            return successResponse(HttpStatuses.OK, category, 'Category updated succesfulle')
        } catch (error: any) {
            await transaction.rollback()

            if (path) {
                await this.imageService.deleteFile(path);
            }
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('messages.CATEGORY.UPDATING_ERROR');
        }
    }

    async deleteCategory(guid: string) {
        const transaction = await this.sequelize.transaction();
        try {
            const category = await this.categoryRepository.findByPk(guid, { transaction })
            if (!category) {
                await transaction.rollback();
                throw new NotFoundException('messages.CATEGORY.NOT_FOUND');
            }

            const pathToDelete = category.icon_path && category.icon_path.length > 0
                ? category.icon_path[0]
                : null;

            await category.destroy({ transaction });

            await transaction.commit();

            if (pathToDelete) {
                await this.imageService.deleteFile(pathToDelete);
            }

            return successResponse(HttpStatuses.OK, null, 'Category deleted succesfully')
        } catch (error: any) {
            await transaction.rollback();
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('messages.CATEGORY.DELETING_ERROR');
        }
    }



    async getCategoryForHome(page: number = 1, limit: number = 10, user_guid?: string) {
        try {

            const offset = (page - 1) * limit;
            const { rows: data, count: totalItems } = await this.categoryRepository.findAndCountAll({
                limit: limit,
                offset: offset,
                order: [['index_number', 'ASC']],
                distinct: true,
                include: [
                    {
                        model: Good,
                        as: 'goods',
                        where: { is_enabled: true },
                        limit: 4,
                        order: [['createdAt', 'DESC']],
                        attributes: ['guid', 'name', 'images_path', 'description', 'discount_price', 'price', 'goods_reduce', 'category_guid'],
                        include: this.goodsService.getDynamicIncludes(user_guid)
                    }
                ],

            });
            const totalPages = Math.ceil(totalItems / limit);

            const response = {
                items: data,
                meta: {
                    totalItems,
                    itemsPerPage: limit,
                    totalPages,
                    currentPage: page,
                }
            };

            return successResponse(HttpStatuses.OK, response, 'Category for Home get successfully')
        } catch (error: any) {
            throw new InternalServerErrorException('messages.CATEGORY.HOME_FETCHING_ERROR');
        }
    }
}
