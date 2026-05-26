import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { UserType } from "src/enums/fieldEnums";

export class RegisterUserDto {

    
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare name: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare phone: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare password: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare role: UserType;

}