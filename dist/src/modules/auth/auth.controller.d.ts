import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AuthService } from './auth.service';
import { ConfirmEmailDto } from './dto/confirm-email.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendConfirmationDto } from './dto/resend-confirmation.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<{
        message: string;
        email: string;
        requiresEmailConfirmation: boolean;
    }>;
    login(loginDto: LoginDto): Promise<{
        token: string;
        user: import("../user/user.service").PublicUser;
    }>;
    confirmEmail(confirmEmailDto: ConfirmEmailDto): Promise<{
        message: string;
        email: string;
    }>;
    confirmEmailAlternative(confirmEmailDto: ConfirmEmailDto): Promise<{
        message: string;
        email: string;
    }>;
    resendConfirmation(resendConfirmationDto: ResendConfirmationDto): Promise<{
        message: string;
        email: string;
    }>;
    resendConfirmationAlternative(resendConfirmationDto: ResendConfirmationDto): Promise<{
        message: string;
        email: string;
    }>;
    me(user: AuthenticatedUser): Promise<import("../user/user.service").PublicUser>;
}
