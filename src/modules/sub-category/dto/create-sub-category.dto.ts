import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID} from "class-validator";

export class CreateSubCategoryDto {
    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    declare name: string;

    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    declare category_guid: string;
}
