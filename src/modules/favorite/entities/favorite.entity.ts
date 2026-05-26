import { BelongsTo, Column, DataType, ForeignKey, Index, Model } from "sequelize-typescript";
import { Table } from "sequelize-typescript";
import { Good } from "src/modules/goods/entities/good.entity";
import { User } from "src/modules/user/entities/user.entity";

@Table({
    tableName: 'tbl_favorite',
    timestamps: true
})

export class Favorite extends Model<Favorite> {

    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true
    })
    declare guid: string;


    @Index
    @ForeignKey(() => Good)
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare good_guid: string;

    @BelongsTo(() => Good, {
        foreignKey: 'good_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
    })
    good!: Good;


    @Index
    @ForeignKey(() => User)
    @Column({
        type: DataType.UUID,
        allowNull: false
    })
    declare user_guid: string;

    @BelongsTo(()=>User,{
        foreignKey: 'user_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
    })
    user!: User;

}
