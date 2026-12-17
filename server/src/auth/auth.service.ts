import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

interface JwtPayload {
  sub: string
  email: string
}

@Injectable()
export class AuthService {
  private logger = new Logger(AuthService.name);
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) { }

  async register (input: { name: string; email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('An account with this email already exists');
    const user = await this.prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash: await bcrypt.hash(input.password, 12),
      },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    const token = await this.issueToken({ id: user.id, email: user.email });
    return { user, token };
  }

  async validateCredentials (emailInput: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: emailInput.trim().toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new BadRequestException('Invalid email or password');
    }
    const token = await this.issueToken({ id: user.id, email: user.email });
    this.logger.log(`User ${user.email} successfully validated`);
    return { user: { id: user.id, name: user.name, email: user.email }, token };
  }
  /**
   * Verify and decode JWT token
   */
  async verifyToken (token: string): Promise<JwtPayload> {
    try {
      return this.jwt.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  async issueToken (user: { id: string; email: string }) {
    return this.jwt.sign(
      { sub: user.id, email: user.email },
      { expiresIn: '7d' },
    );
  }

  async validateUser (id: string) {
    try {
      const user = await this.prisma.user.findFirst({
        where: { id },
        select: { id: true, name: true, email: true, createdAt: true },
      });
      if (!user) throw new UnauthorizedException('Invalid user');
      return user;
    } catch (error: any) {
      this.logger.error("CODE:", error.code);
      this.logger.error("META:", JSON.stringify(error.meta));
      this.logger.error("FULL:", error.message);
      this.logger.error(`Failed to validate user with id ${id}`, error instanceof Error ? error.stack : undefined);
      throw new UnauthorizedException('Invalid user');
    }
  }
}
