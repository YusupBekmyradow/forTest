import { Model } from "sequelize-typescript";
import { Column, DataType, HasMany, Table } from "sequelize-typescript";
import { Brend } from "src/modules/brends/entities/brend.entity";
import { Good } from "src/modules/goods/entities/good.entity";
import { SubCategory } from "src/modules/sub-category/entities/sub-category.entity";

@Table({
    tableName: 'tbl_categories',
    timestamps: true
})

export class Category extends Model<Category> {

    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    declare guid: string;


    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare name: string;


    @Column({
        type: DataType.INTEGER,
        defaultValue: 0,
    })
    declare index_number: number;


    @Column({
        type: DataType.ARRAY(DataType.STRING),
        allowNull: true,
    })
    declare icon_path: string[];


    @HasMany(() => Good, {
        foreignKey: 'category_guid',
        sourceKey: 'guid',
    })
    declare goods: Good[];


    @HasMany(() => SubCategory, {
        foreignKey: 'category_guid',
        sourceKey: 'guid',
    })
    declare subCategories: SubCategory[];

    @HasMany(() => Brend, {
        foreignKey: 'category_guid',
        sourceKey: 'guid',
    })
    declare brends: Brend[]
}
