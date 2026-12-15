import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto';
import { JwtAuthGuard } from './auth.guard';
import { CurrentUser, type AuthUser } from '../common/authenticated-user';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private config: ConfigService) { }

  private cookieOptions () {
    return {
      httpOnly: true,
      secure: this.config.get('COOKIE_SECURE') === 'true',
      sameSite: 'lax' as const,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };
  }

  @Post('register')
  async register (@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.auth.register(dto);
    const token = await this.auth.issueToken({ id: user.id, email: user.email });
    res.cookie('access_token', token, this.cookieOptions());
    return { user };
  }

  @Post('login')
  async login (@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.auth.validateCredentials(dto.email, dto.password);
    const token = await this.auth.issueToken(user);
    res.cookie('access_token', token, this.cookieOptions());
    return { user };
  }

  @Post('logout')
  logout (@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: this.config.get('COOKIE_SECURE') === 'true',
      sameSite: 'lax',
      path: '/',
    });
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me (@CurrentUser() user: AuthUser) {
    return { user: await this.auth.getPublicUser(user.userId) };
  }
}
