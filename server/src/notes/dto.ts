import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
export class CreateNoteDto {
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
  @IsString() @IsOptional() content?: string;
}

export class UpdateNoteDto {
  @IsString() @IsOptional() @MinLength(1) @MaxLength(160) title?: string;
  @IsString() @IsOptional() content?: string;
}
