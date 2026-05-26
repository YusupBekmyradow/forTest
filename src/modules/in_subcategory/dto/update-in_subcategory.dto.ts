import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class UpdateInSubcategoryDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare name: string;
}
