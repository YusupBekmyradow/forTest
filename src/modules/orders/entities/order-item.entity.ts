import { Model } from "sequelize-typescript";
import { BelongsTo, Column, DataType, ForeignKey, Table } from "sequelize-typescript";
import { Order } from "./order.entity";
import { Good } from "src/modules/goods/entities/good.entity";



@Table({
    tableName: 'tbl_order_items',
    timestamps: false
})

export class OrderItem extends Model<OrderItem> {

    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true
    })
    declare guid: string;


    
    @Column({
        type: DataType.UUID,
        allowNull: false
    })
    declare order_guid: string;

    @BelongsTo(() => Order, {
        foreignKey: 'order_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
    })
    declare order: Order;


    
    @Column({
        type: DataType.UUID,
        allowNull: false
    })
    declare good_guid: string;

    @BelongsTo(() => Good, {
        foreignKey: 'good_guid',
        targetKey: 'guid',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
    })
    declare good: Good;


    @Column({
        type: DataType.INTEGER,
        allowNull: false
    })
    declare count: number;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false
    })
    declare price_at_time: number;


    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false
    })
    declare sub_total: number;
}