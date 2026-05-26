import { Model } from "sequelize-typescript";
import { BelongsTo, Column, DataType, ForeignKey, HasMany, Table } from "sequelize-typescript";
import { Category } from "src/modules/category/entities/category.entity";
import { Good } from "src/modules/goods/entities/good.entity";
import { InSubcategory } from "src/modules/in_subcategory/entities/in_subcategory.entity";

@Table({
    tableName: 'tbl_subCategory',
    timestamps: true,
})
export class SubCategory extends Model<SubCategory> {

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
        type: DataType.UUID,
        allowNull: false,
    })
    declare category_guid: string

    @BelongsTo(()=> Category,{
        foreignKey: 'category_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
    })
    declare category: Category;



    @HasMany(() => Good, {
        foreignKey: 'subcategory_guid',
        sourceKey: 'guid',
    })
    declare goods: Good[];

    
    @HasMany(() => InSubcategory, {
        foreignKey: 'subcategory_guid',
        sourceKey: 'guid',
    })
    declare inSubcategories: InSubcategory[];
}