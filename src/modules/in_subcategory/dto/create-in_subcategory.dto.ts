import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID} from "class-validator";


export class CreateInSubcategoryDto {

    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    declare subcategory_guid: string

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare name: string;
}
