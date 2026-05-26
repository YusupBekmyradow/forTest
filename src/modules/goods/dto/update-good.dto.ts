import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateGoodDto {
    @ApiProperty()
    @IsString()
    @IsOptional()
    declare name: string;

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

}