import { BelongsTo, ForeignKey, HasMany, Index, Table } from "sequelize-typescript";
import { Column, DataType, Model } from "sequelize-typescript";
import { User } from "src/modules/user/entities/user.entity";
import { OrderItem } from "./order-item.entity";


@Table({
    tableName: 'tbl_orders',
    timestamps: true
})

export class Order extends Model<Order> {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true
    })
    declare guid: string;

    @Column({
        type: DataType.STRING,
        unique: true
    })
    declare order_number: string;

    @Index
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


    @Column({
        type: DataType.DECIMAL(10, 2),
        defaultValue: 0
    })
    declare total_price: number;

    @Column({
        type: DataType.DECIMAL(10, 2),
        defaultValue: 0
    })
    declare delivery_fee: number;

    @Index
    @Column({
        type: DataType.STRING,
        defaultValue: 'PENDING'
    })
    declare status: string;

    @Column({
        type: DataType.TEXT,
        allowNull: false
    })
    declare address: string;

    @Column({
        type: DataType.DATE,
        defaultValue: DataType.NOW
    })
    declare order_date: Date;

    @HasMany(() => OrderItem, {
        foreignKey: 'order_guid',
        sourceKey: 'guid'
    })
    declare items: OrderItem[];
}
