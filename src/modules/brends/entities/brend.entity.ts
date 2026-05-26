import { Model, BelongsTo, Column, DataType, ForeignKey, Table } from "sequelize-typescript";
import { Category } from "src/modules/category/entities/category.entity";

@Table({
    tableName: 'tbl_brends',
    timestamps: true,
})

export class Brend extends Model<Brend>{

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
        type: DataType.ARRAY(DataType.STRING),
        allowNull: true
    })
    declare images_path: string[];

    @ForeignKey(() => Category)
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare category_guid: string;

    @BelongsTo(()=> Category,{
        foreignKey: 'category_guid',
        targetKey: 'guid',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    })
    declare category: Category;
}
