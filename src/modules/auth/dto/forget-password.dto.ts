import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class ForgetPasswordDto {

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  declare phone: string;
}