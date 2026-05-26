import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateSubCategoryDto {
@ApiProperty()
    @IsNotEmpty()
    @IsString()
    declare name: string;
}
