import { HasMany, Model } from "sequelize-typescript";
import { Column, DataType, Table, Unique } from "sequelize-typescript";
import { UserType } from "src/enums/fieldEnums";
import { Basket } from "src/modules/basket/entities/basket.entity";
import { Favorite } from "src/modules/favorite/entities/favorite.entity";
import { Good } from "src/modules/goods/entities/good.entity";
import { Order } from "src/modules/orders/entities/order.entity";


@Table({
    tableName: 'tbl_users',
    timestamps: true
})
export class User extends Model<User> {

    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    declare guid: string

    @Column({
        type: DataType.STRING(50),
        allowNull: false,
    })
    declare name: string;

    @Unique
    @Column({
        type: DataType.STRING(20),
        allowNull: false,
    })
    declare phone: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare password: string;

    @Column({
        type: DataType.BOOLEAN,
        allowNull: true,
        defaultValue: true
    })
    declare is_enabled: boolean;


    @Column({
        type: DataType.ENUM(...Object.values(UserType)),
        allowNull: false,
    })
    declare role: UserType;


    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare adress: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare extensive_adress: string;

    @Column({
        type: DataType.DATEONLY,
        allowNull: true
    })
    declare birth_date: Date;

    @Column({
        type: DataType.TEXT,
        allowNull: true,
    })
    declare refresh_token: string | null;

    @HasMany(() => Favorite, {
        foreignKey: 'user_guid',
        sourceKey: 'guid',
    })
    declare favorites: Favorite[];

    @HasMany(() => Basket, {
        foreignKey: 'user_guid',
        sourceKey: 'guid',
    })
    declare baskets: Basket[];

    @HasMany(() => Order, {
        foreignKey: 'user_guid',
        sourceKey: 'guid',
    })
    declare orders: Order[];
}