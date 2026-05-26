import { Controller, Post, Body, Request, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiBearerAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgetPasswordDto } from './dto/forget-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { VerifyPasswordOtpDto } from './dto/Passwordverify-otp.dto';

@ApiTags('Auth')
@Controller('auth')
@ApiHeader({ name: 'accept-language', schema: { default: 'tm' } })
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 2, ttl: 60000 } })
  @Post('/register')
  async registerUser(@Body() registerUserDto: RegisterUserDto) {
    return this.authService.registerUser(registerUserDto);
  }

  @Post('/verify-otp')
  async verifyOtp(@Body() verifyOtp: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtp);
  }

  @Post('/login')
  async login(@Body() loginUserDto: LoginUserDto) {
    return this.authService.login(loginUserDto)
  }

  @ApiBearerAuth('bearerAuth')
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req) {
    return this.authService.logout(req.user);
  }

  @Delete('/:guid')
  async deleteUser(@Param('guid') guid: string) {
    return this.authService.deleteUser(guid);
  }


  @Post('/refreshToken')
  async refresh(@Body() sentRefreshToken: RefreshTokenDto) {
    return this.authService.refreshToken(sentRefreshToken)
  }

  @Post('/forget-password')
  async forgetPassword(@Body() forgetDto: ForgetPasswordDto) {
    return await this.authService.forgetPassword(forgetDto.phone);
  }

  @Post('verify-password-otp')
  async passwordVerify(@Body() passverifyDto: VerifyPasswordOtpDto) {
    return await this.authService.passwordVerify(passverifyDto.phone, passverifyDto.otp_code);
  }

  @Post('/change-password')
  async changePassword(@Body() changeDto: ChangePasswordDto) {
    return await this.authService.changePassword(changeDto.phone, changeDto.new_password);
  }
}