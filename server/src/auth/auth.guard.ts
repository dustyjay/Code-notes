import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Reflector } from '@nestjs/core';
export const IS_PUBLIC_KEY = 'isPublic';

@Injectable()
export class JwtAuthGuard implements CanActivate {

  constructor(private readonly auth: AuthService, private readonly reflector: Reflector) { }

  async canActivate (context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];
    if (!authHeader) { throw new UnauthorizedException('Authorization header missing'); }

    const [prefix, token] = authHeader.split(' ');
    if (prefix !== 'Bearer') { throw new UnauthorizedException('Authorization header must start with Bearer'); }
    if (!token) { throw new UnauthorizedException('Bearer token is required'); }

    // Verify JWT token and extract payload
    let jwtPayload;
    try {
      jwtPayload = await this.auth.verifyToken(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired access token');
    }
    request.user = await this.auth.validateUser(jwtPayload.sub);
    return true;

  }
}
