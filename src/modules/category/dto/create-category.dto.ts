import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCategoryDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare name: string;


    @ApiProperty({
        type: 'string',
        format: 'binary',
        required: false
    })
    @IsOptional()
    declare icon_path?: any;
}
