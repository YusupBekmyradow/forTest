import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsUUID, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateBasketDto {

    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    declare good_guid: string;

}
