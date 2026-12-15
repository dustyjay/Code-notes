import { IsString, MinLength, MaxLength } from 'class-validator';
export class CreateWorkspaceDto {
  @IsString() @MinLength(1) @MaxLength(100) name!: string;
}
export class UpdateWorkspaceDto extends CreateWorkspaceDto {}
export class JoinWorkspaceDto {
  @IsString() @MinLength(6) @MaxLength(32) code!: string;
}
