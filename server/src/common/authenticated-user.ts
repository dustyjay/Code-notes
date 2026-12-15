import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export type AuthUser = { userId: string; email: string };
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest().user,
);
