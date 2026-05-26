import { BadRequestException, ForbiddenException, Inject, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { RegisterUserDto } from './dto/register-user.dto';
import { generateOtpCode } from 'src/helpers/genereateOtpCode';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';
import { InjectModel } from '@nestjs/sequelize';
import { SmsService } from '../sms/sms.service';
import { User } from '../user/entities/user.entity';
import Redis from 'ioredis';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import * as bcrypt from 'bcrypt';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { error } from 'console';



@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User)
    private userRepository: typeof User,
    private readonly smsService: SmsService,
    private jwtService: JwtService,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
  ) { }


  async registerUser(registerUserDto: RegisterUserDto) {
    try {
      const existUser = await this.userRepository.findOne({
        where: { phone: registerUserDto.phone }
      })
      if (existUser) {
        throw new ForbiddenException('messages.AUTH.USER_ALREADY_EXISTS');
      }
      const otpCode = generateOtpCode();

      try {
        await this.smsService.sendOtp(registerUserDto.phone, otpCode);

        await this.redisClient.set(
          `register_${registerUserDto.phone}`,
          JSON.stringify({ ...registerUserDto, otpCode }),
          'EX',
          60
        );

        return successResponse(HttpStatuses.CREATED, otpCode, 'otp send successfully')
      } catch (err) {
        throw new InternalServerErrorException('messages.AUTH.OTP_NOT_SENT');
      }
    } catch (error) {
      if (error instanceof ForbiddenException || error instanceof InternalServerErrorException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }


  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    try {
      const cachedDataStr = await this.redisClient.get(`register_${verifyOtpDto.phone}`);
      if (cachedDataStr === null || cachedDataStr === undefined) {
        throw new BadRequestException('messages.AUTH.OTP_EXPIRED');
      }

      const cachedData = JSON.parse(cachedDataStr);

      if (Number(cachedData.otpCode) != Number(verifyOtpDto.otp_code)) {
        throw new BadRequestException('messages.AUTH.INVALID_OTP');
      }

      const hashedPassword = await bcrypt.hash(cachedData.password, 10);
      const newUser = await this.userRepository.create({
        phone: verifyOtpDto.phone,
        password: hashedPassword,
        role: cachedData.role,
        name: cachedData.name
      } as any)
      await this.redisClient.del(`register_${verifyOtpDto.phone}`);

      return successResponse(HttpStatuses.CREATED, newUser, 'User created succesfully')
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }



  async login(loginDto: LoginUserDto) {
    try {
      const { phone, password } = loginDto;
      const user = await this.userRepository.findOne({ where: { phone, is_enabled: true } });

      if (!user) {
        throw new NotFoundException('messages.AUTH.USER_NOT_FOUND');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new ForbiddenException('messages.AUTH.INVALID_PASSWORD');
      }

      const payload = { phone: user.phone, guid: user.guid, role: user.role }
      const access_token = await this.jwtService.sign(payload, { expiresIn: '15m' });
      const refresh_token = await this.jwtService.sign(payload, { expiresIn: '30d' });

      await this.userRepository.update(
        { refresh_token },
        { where: { guid: user.guid } })

      return successResponse(HttpStatuses.OK, { access_token, refresh_token }, 'enum login successfully');
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }

  async logout(user: User) {
    try {
      const existUser = await this.userRepository.findOne({ where: { guid: user.guid } });
      if (!existUser) throw new NotFoundException('messages.AUTH.USER_NOT_FOUND');

      await this.userRepository.update(
        { refresh_token: null } as any,
        { where: { guid: user.guid } }
      );

      return successResponse(HttpStatuses.OK, '', 'User logged out succesfully');
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }

  async deleteUser(guid: string) {
    try {
      const existUer = await this.userRepository.findOne({ where: { guid: guid } });
      if (!existUer) throw new NotFoundException('messages.AUTH.USER_NOT_FOUND');

      await existUer.destroy();

      return successResponse(HttpStatuses.OK, null, 'User delete successfully');
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }

  async refreshToken(sentRefreshToken: RefreshTokenDto) {
    try {
      let payload: any;
      try {
        payload = await this.jwtService.verifyAsync(sentRefreshToken.refresh_token);
      } catch (error) {
        throw new UnauthorizedException('messages.AUTH.INVALID_REFRESH_TOKEN');
      }

      const user = await this.userRepository.findOne({ where: { guid: payload.guid } });
      if (!user || user.refresh_token !== sentRefreshToken.refresh_token) {
        throw new UnauthorizedException('messages.AUTH.TOKEN_REUSE_DETECTED');
      }

      const { exp, iat, ...restPayload } = payload;
      const newAccessToken = await this.jwtService.signAsync(restPayload, { expiresIn: '15m' });
      const newRefreshToken = await this.jwtService.signAsync(restPayload, { expiresIn: '30d' });

      await this.userRepository.update(
        { refresh_token: newRefreshToken },
        { where: { guid: user.guid } }
      );


      return successResponse(HttpStatuses.OK, { access_token: newAccessToken, refresh_token: newRefreshToken }, 'Tokens refreshed succesfully');
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }



  async forgetPassword(phone: string) {
    try {
      const user = await this.userRepository.findOne({ where: { phone: phone } });
      if (!user) {
        throw new NotFoundException('messages.AUTH.USER_NOT_FOUND');
      }

      const otpCode = generateOtpCode();
      try {
        await this.smsService.sendOtp(phone, otpCode);

        await this.redisClient.set(
          `forgetPassword_${phone}`,
          JSON.stringify({ phone, otpCode }),
          'EX',
          120
        )
        return successResponse(HttpStatuses.OK, otpCode, 'otpCode send successfully');
      } catch (error) {
        throw new InternalServerErrorException('messages.AUTH.OTP_NOT_SENT');
      }
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof InternalServerErrorException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }


  async passwordVerify(phone: string, otpCod: number) {
    const cachedDataStr = await this.redisClient.get(`forgetPassword_${phone}`);
    if (cachedDataStr === null || cachedDataStr === undefined) {
      throw new BadRequestException('messages.AUTH.OTP_EXPIRED');
    }

    const cachedData = JSON.parse(cachedDataStr);
    if (Number(cachedData.otpCode) != Number(otpCod)) {
      throw new BadRequestException('messages.AUTH.INVALID_OTP');
    }
    return successResponse(HttpStatuses.OK, otpCod, 'otp true')
  }


  async changePassword(phone: string, newPassword: string) {
    const cachedDataStr = await this.redisClient.get(`forgetPassword_${phone}`);
    if (cachedDataStr === null || cachedDataStr === undefined) {
      throw new BadRequestException('messages.AUTH.OTP_EXPIRED');
    }
    try {
      const user = await this.userRepository.findOne({ where: { phone: phone } });

      if (!user) {
        throw new NotFoundException('messages.AUTH.USER_NOT_FOUND');
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);

      await this.userRepository.update(
        { password: hashedPassword },
        { where: { guid: user.guid } }
      )

      await this.redisClient.del(`forgetPassword_${phone}`);

      return successResponse(HttpStatuses.OK, hashedPassword, 'password changed succesfully');
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.AUTH.INTERNAL_ERROR');
    }
  }
}