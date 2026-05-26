import { BelongsTo, ForeignKey, Index, Model } from "sequelize-typescript";
import { Column, DataType, Table } from "sequelize-typescript";
import { Good } from "src/modules/goods/entities/good.entity";
import { User } from "src/modules/user/entities/user.entity";


@Table({
    tableName: 'tbl_baskets',
    timestamps: true,
})
export class Basket extends Model<Basket> {

    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true
    })
    declare guid: string;


    @Column({
        type: DataType.INTEGER,
        defaultValue: 0
    })
    declare get_goods_count: number;


    @Index({
        name: 'user_good_unique_idx',
        unique: true
    })
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare good_guid: string;

    @BelongsTo(() => Good, {
        foreignKey: 'good_guid',
        as: 'good',
        targetKey: 'guid',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    })
    declare good: Good;

    
    @Index({
        name: 'user_good_unique_idx',
        unique: true
    })
    @Column({
        type: DataType.UUID,
        allowNull: false
    })
    declare user_guid: string;

    @BelongsTo(() => User, {
        foreignKey: 'user_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
    })
    declare user: User

    
    @Column(DataType.VIRTUAL)
    get sub_total(): number {
        if (!this.good) return 0;

        const p = parseFloat(String(this.good.price || 0));
        const dp = parseFloat(String(this.good.discount_price || 0));

        const finalPrice = dp > 0 ? dp : p;

        return Number(this.get_goods_count) * finalPrice;
    }
}
