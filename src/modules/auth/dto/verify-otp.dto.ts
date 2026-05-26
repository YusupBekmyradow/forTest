import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class VerifyOtpDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare phone: string;

    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
    declare otp_code: number;
}