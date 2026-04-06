import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { MailService } from '../mail/mail.service';
import { RoleName } from '../role/role.enum';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const RESEND_CONFIRMATION_COOLDOWN_MS = 60_000;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) {}

  async register(registerDto: RegisterDto) {
    const roleName = this.getRoleForPublicRegister(registerDto.roleName);

    const user = await this.userService.create(
      {
        ...registerDto,
        roleName,
      } as CreateUserDto,
      {
        emailVerified: false,
      },
    );

    try {
      const confirmationToken = this.generateEmailConfirmationToken();

      await this.userService.setEmailConfirmationToken(user.id, confirmationToken);
      await this.sendEmailConfirmation(
        user.email,
        user.firstName,
        confirmationToken,
      );
    } catch (error) {
      await this.userService.deleteById(user.id);
      throw this.mapMailDeliveryError(error);
    }

    return {
      message: 'Registro exitoso. Revisa tu correo para confirmar la cuenta.',
      email: user.email,
      requiresEmailConfirmation: true,
    };
  }

  async confirmEmail(token: string) {
    const user = await this.userService.findByEmailConfirmationToken(token);

    if (!user) {
      throw new BadRequestException('Token de confirmación inválido');
    }

    if (user.emailVerified) {
      return {
        message: 'El correo ya estaba confirmado.',
        email: user.email,
      };
    }

    await this.userService.markEmailAsVerified(user);
    await this.mailService.sendEmailConfirmed(user.email, user.firstName);

    return {
      message: 'Correo confirmado correctamente.',
      email: user.email,
    };
  }

  async resendConfirmation(email: string) {
    const user = await this.userService.findByEmail(email);

    if (!user) {
      return {
        message:
          'Si el correo existe en la plataforma, recibirás un nuevo mensaje de confirmación.',
        email,
      };
    }

    if (user.emailVerified) {
      return {
        message: 'Tu correo ya está confirmado.',
        email: user.email,
      };
    }

    if (
      user.emailConfirmationSentAt &&
      Date.now() - user.emailConfirmationSentAt.getTime() <
        RESEND_CONFIRMATION_COOLDOWN_MS
    ) {
      throw new BadRequestException(
        'Debes esperar al menos 1 minuto para reenviar el correo.',
      );
    }

    const confirmationToken = this.generateEmailConfirmationToken();
    const publicUser = await this.userService.setEmailConfirmationToken(
      user.id,
      confirmationToken,
    );

    try {
      await this.sendEmailConfirmation(
        publicUser.email,
        publicUser.firstName,
        confirmationToken,
      );
    } catch (error) {
      throw this.mapMailDeliveryError(error);
    }

    return {
      message: 'Correo de confirmación reenviado.',
      email: publicUser.email,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.userService.findByEmailWithPassword(loginDto.email);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isValidPassword = await bcrypt.compare(loginDto.password, user.password);

    if (!isValidPassword) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException(
        'Debes confirmar tu correo antes de iniciar sesión.',
      );
    }

    const publicUser = this.userService.toPublicUser(user);

    return {
      token: this.generateToken(publicUser.id, publicUser.email, publicUser.role.name as RoleName),
      user: publicUser,
    };
  }

  async me(user: AuthenticatedUser) {
    const fullUser = await this.userService.findById(user.id);

    if (!fullUser) {
      throw new BadRequestException('Usuario no encontrado');
    }

    return this.userService.toPublicUser(fullUser);
  }

  private generateToken(id: string, email: string, role: RoleName): string {
    return this.jwtService.sign({
      sub: id,
      email,
      role,
    });
  }

  private generateEmailConfirmationToken(): string {
    return randomBytes(32).toString('hex');
  }

  private async sendEmailConfirmation(
    email: string,
    firstName: string,
    token: string,
  ): Promise<void> {
    const frontUrl = this.configService.get<string>(
      'FRONT_URL',
      'http://localhost:5173',
    );
    const normalizedFrontUrl = frontUrl.endsWith('/')
      ? frontUrl.slice(0, -1)
      : frontUrl;

    await this.mailService.sendEmailConfirmation(
      email,
      firstName,
      `${normalizedFrontUrl}/verify-email/${token}`,
    );
  }

  private getRoleForPublicRegister(roleName?: RoleName): RoleName {
    if (!roleName) {
      return RoleName.ESTUDIANTE;
    }

    if (roleName === RoleName.ADMINISTRADOR) {
      return RoleName.ESTUDIANTE;
    }

    return roleName;
  }

  private mapMailDeliveryError(error: unknown): ServiceUnavailableException {
    const lowerErrorText = this.extractMailErrorText(error).toLowerCase();
    const isUnauthorizedIpError =
      lowerErrorText.includes('unrecognised ip') ||
      lowerErrorText.includes('authorised_ips') ||
      lowerErrorText.includes('authorized_ips') ||
      (this.extractMailErrorStatus(error) === 401 &&
        lowerErrorText.includes('unauthorized'));

    if (isUnauthorizedIpError) {
      return new ServiceUnavailableException(
        'Brevo rechazó el envío de correo por IP no autorizada. Debes autorizar la IP actual en Brevo (Security > Authorised IPs) y reintentar.',
      );
    }

    const message = this.extractMailErrorText(error);
    this.logger.error(`Fallo al enviar correo de confirmación: ${message}`);

    return new ServiceUnavailableException(
      'No fue posible enviar el correo de confirmación. Verifica la configuración del proveedor de correo e inténtalo de nuevo.',
    );
  }

  private extractMailErrorStatus(error: unknown): number | null {
    if (!error || typeof error !== 'object') {
      return null;
    }

    if (
      'status' in error &&
      typeof (error as { status?: unknown }).status === 'number'
    ) {
      return (error as { status: number }).status;
    }

    const response = (error as { response?: unknown }).response;
    if (
      response &&
      typeof response === 'object' &&
      'status' in response &&
      typeof (response as { status?: unknown }).status === 'number'
    ) {
      return (response as { status: number }).status;
    }

    return null;
  }

  private extractMailErrorText(error: unknown): string {
    if (!error || typeof error !== 'object') {
      return 'Error desconocido';
    }

    const response = (error as { response?: unknown }).response;
    if (
      response &&
      typeof response === 'object' &&
      'text' in response &&
      typeof (response as { text?: unknown }).text === 'string'
    ) {
      return (response as { text: string }).text;
    }

    if (
      'message' in error &&
      typeof (error as { message?: unknown }).message === 'string'
    ) {
      return (error as { message: string }).message;
    }

    return 'Error desconocido';
  }
}
