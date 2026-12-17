import { createParamDecorator, SetMetadata } from "@nestjs/common";
import { applyDecorators } from "@nestjs/common";
import { IS_PUBLIC_KEY } from "./auth.guard";

export interface AuthUser {
  id: string
  name: string
  email: string
  createdAt: Date
}
export const Public = () => applyDecorators(SetMetadata(IS_PUBLIC_KEY, true));

export const CurrentUser = createParamDecorator((data, ctx) => {
  const req = ctx.switchToHttp().getRequest();

  return req.user;
})
