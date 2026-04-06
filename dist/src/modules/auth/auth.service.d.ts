import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { MailService } from '../mail/mail.service';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthService {
    private readonly userService;
    private readonly jwtService;
    private readonly configService;
    private readonly mailService;
    private readonly logger;
    constructor(userService: UserService, jwtService: JwtService, configService: ConfigService, mailService: MailService);
    register(registerDto: RegisterDto): Promise<{
        message: string;
        email: string;
        requiresEmailConfirmation: boolean;
    }>;
    confirmEmail(token: string): Promise<{
        message: string;
        email: string;
    }>;
    resendConfirmation(email: string): Promise<{
        message: string;
        email: string;
    }>;
    login(loginDto: LoginDto): Promise<{
        token: string;
        user: import("../user/user.service").PublicUser;
    }>;
    me(user: AuthenticatedUser): Promise<import("../user/user.service").PublicUser>;
    private generateToken;
    private generateEmailConfirmationToken;
    private sendEmailConfirmation;
    private getRoleForPublicRegister;
    private mapMailDeliveryError;
    private extractMailErrorStatus;
    private extractMailErrorText;
}
