import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
export class CreateWorkspaceDto {
  @IsString() @MinLength(1) @MaxLength(100) name!: string;

  @IsString() @MaxLength(255) @IsOptional() description?: string;
}
export class UpdateWorkspaceDto extends CreateWorkspaceDto { }
export class JoinWorkspaceDto {
  @IsString() @MinLength(6) @MaxLength(32) code!: string;
}
