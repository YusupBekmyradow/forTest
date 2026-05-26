import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsArray, IsString, IsUUID, IsObject } from "class-validator";

class LocalizedString {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare tm: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    declare ru: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    declare en: string;
}

export class CreateGoodDto {
    @ApiProperty({ type: LocalizedString })
    @IsObject()
    @IsNotEmpty()
    @Type(() => LocalizedString)
    declare name: LocalizedString;

    @ApiPropertyOptional({
        type: 'array',
        items: { type: 'string', format: 'binary' },
        required: false
    })
    @IsOptional()
    @IsArray()
    declare images_path: string[];

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    declare description: string;

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
    @Type(() => Number)
    declare goods_count: number;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    declare barcode: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    declare goods_code: string;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    declare price: number;

    @ApiPropertyOptional()
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    declare discount_price: number;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    declare goods_reduce: string;

    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    declare category_guid: string;

    @ApiPropertyOptional()
    @IsOptional()
    @Transform(({ value }) => (value === "" || value === null ? undefined : value))
    @IsUUID()
    declare subcategory_guid: string;

    @ApiPropertyOptional()
    @IsOptional()
    @Transform(({ value }) => (value === "" || value === null ? undefined : value))
    @IsUUID()
    declare in_subcategory_guid: string;
}
