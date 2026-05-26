import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class ChangePasswordDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare phone: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare new_password: string;
}