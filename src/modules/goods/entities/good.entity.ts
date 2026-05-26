import { BeforeSave, HasMany, Model } from "sequelize-typescript";
import { BelongsTo, Column, DataType, ForeignKey, Index, Table, Unique } from "sequelize-typescript";
import { Basket } from "src/modules/basket/entities/basket.entity";
import { Category } from "src/modules/category/entities/category.entity";
import { Favorite } from "src/modules/favorite/entities/favorite.entity";
import { InSubcategory } from "src/modules/in_subcategory/entities/in_subcategory.entity";
import { OrderItem } from "src/modules/orders/entities/order-item.entity";
import { Order } from "src/modules/orders/entities/order.entity";
import { SubCategory } from "src/modules/sub-category/entities/sub-category.entity";

@Table({
    tableName: 'tbl_goods',
    timestamps: true,
    indexes: [
        {
            name: 'idx_goods_trgm_search',
            using: 'gin',
            fields: ['search_text'],
            operator: 'gin_trgm_ops',
        },
    ],
})
export class Good extends Model<Good> {

    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    declare guid: string;

    @Column({
        type: DataType.JSONB,
        allowNull: false,
        defaultValue: { tm: '', ru: '', en: '' }
    })
    declare name: { tm: string; ru: string; en: string };

    @Column({
        type: DataType.JSON,
        allowNull: true,
    })
    declare images_path: string[];

    @Column({
        type: DataType.JSONB,
        allowNull: true,
        defaultValue: { tm: '', ru: '', en: '' }
    })
    declare description: { tm: string; ru: string; en: string } | null;


    @Unique
    @Column({
        type: DataType.STRING(50),
        allowNull: true,
    })
    declare barcode: string;


    @Unique
    @Column({
        type: DataType.STRING(50),
        allowNull: true
    })
    declare goods_code: string;

    @Index
    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: true,
    })
    declare price: number;

    @Index
    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: true,
    })
    declare discount_price: number;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare goods_reduce: string;

    @Column({
        type: DataType.INTEGER,
        defaultValue: 0,
    })
    declare goods_count: number;

    @Index
    @Column({
        type: DataType.BOOLEAN,
        defaultValue: true,
    })
    declare is_enabled: boolean;


    @Column({
        type: DataType.INTEGER,
        defaultValue: 0
    })
    declare index_number: number;

    @Index
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare category_guid: string;

    @BelongsTo(() => Category, {
        foreignKey: 'category_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
    })
    declare category: Category;



    @Column({
        type: DataType.UUID,
        allowNull: true,
    })
    declare subcategory_guid: string;

    @BelongsTo(() => SubCategory, {
        foreignKey: 'subcategory_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
    })
    declare subCategory: SubCategory;



    @Column({
        type: DataType.UUID,
        allowNull: true,
    })
    declare in_subcategory_guid: string;

    @BelongsTo(() => InSubcategory, {
        foreignKey: 'in_subcategory_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
    })
    declare inSubCategory: InSubcategory;


    @HasMany(() => Favorite, {
        foreignKey: 'good_guid',
        sourceKey: 'guid',
    })
    declare favorites: Favorite[];

    @HasMany(() => Basket, {
        foreignKey: 'good_guid',
        sourceKey: 'guid',
    })
    declare baskets: Basket[];

    @HasMany(() => Order, {
        foreignKey: 'good_guid',
        sourceKey: 'guid',
    })
    declare orders: Order[];


    @HasMany(() => OrderItem, {
        foreignKey: 'good_guid',
        sourceKey: 'guid'
    })
    declare items: OrderItem[];

    @Column({
        type: DataType.TEXT,
    })
    declare search_text: string;

    @BeforeSave
    static async updateSearchText(instance: Good) {
        const nameTm = instance.name?.tm || '';
        const nameRu = instance.name?.ru || '';
        const nameEn = instance.name?.en || '';
        const descTm = instance.description?.tm || '';
        const descRu = instance.description?.ru || '';
        const descEn = instance.description?.en || '';
        const rawText = `${nameTm} ${nameRu} ${nameEn} ${descTm} ${descRu} ${descEn}`; instance.search_text = rawText.toLowerCase()
            .replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ö/g, 'o')
            .replace(/ü/g, 'u').replace(/ğ/g, 'g').replace(/ı/g, 'i')
            .replace(/ý/g, 'y').replace(/ň/g, 'n').replace(/ä/g, 'a');
    }

}
