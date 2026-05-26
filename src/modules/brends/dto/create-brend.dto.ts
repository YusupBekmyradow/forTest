import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNotEmpty, IsOptional, IsString } from "class-validator";
export class CreateBrendDto {
    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    declare name: string

    @ApiProperty({
        type: 'string',
        format: 'binary',
        required: false
    })
    @IsOptional()
    declare images_path?: any;

    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    declare category_guid: string;
}
