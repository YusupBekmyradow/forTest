import { Model } from "sequelize-typescript";
import { BelongsTo, Column, DataType, ForeignKey, HasMany, Table } from "sequelize-typescript";
import { Good } from "src/modules/goods/entities/good.entity";
import { SubCategory } from "src/modules/sub-category/entities/sub-category.entity";

@Table({
    tableName: 'tbl_inSubCategory',
    timestamps: true,
})
export class InSubcategory extends Model<InSubcategory> {

    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    declare guid: string;

    @Column({
        type: DataType.STRING,
        allowNull: false
    })
    declare name: string;

    
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare subcategory_guid: string;

    @BelongsTo(() => SubCategory,{ 
    foreignKey: 'subcategory_guid',
    targetKey: 'guid',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
    })
    declare subcategory: SubCategory;


    @HasMany(()=> Good,{
        foreignKey: 'in_subcategory_guid',
        sourceKey: 'guid',
    })
    declare goods: Good[];
}
