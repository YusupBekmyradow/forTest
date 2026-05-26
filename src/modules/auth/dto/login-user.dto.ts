import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class LoginUserDto{

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare phone: string

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare password: string;
}