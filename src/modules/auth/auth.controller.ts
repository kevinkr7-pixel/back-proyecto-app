import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';

import { AuthUser } from '../../common/decorators/auth-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AuthService } from './auth.service';
import { ConfirmEmailDto } from './dto/confirm-email.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendConfirmationDto } from './dto/resend-confirmation.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('confirm')
  confirmEmail(@Body() confirmEmailDto: ConfirmEmailDto) {
    return this.authService.confirmEmail(confirmEmailDto.token);
  }

  @Post('confirm-email')
  confirmEmailAlternative(@Body() confirmEmailDto: ConfirmEmailDto) {
    return this.authService.confirmEmail(confirmEmailDto.token);
  }

  @Post('resend-confirmation')
  resendConfirmation(@Body() resendConfirmationDto: ResendConfirmationDto) {
    return this.authService.resendConfirmation(resendConfirmationDto.email);
  }

  @Post('resend-email')
  resendConfirmationAlternative(@Body() resendConfirmationDto: ResendConfirmationDto) {
    return this.authService.resendConfirmation(resendConfirmationDto.email);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@AuthUser() user: AuthenticatedUser) {
    return this.authService.me(user);
  }
}
