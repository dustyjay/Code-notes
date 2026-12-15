import { IsString, MinLength, MaxLength } from 'class-validator';
export class CreateNoteDto {
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
}
export class RenameNoteDto extends CreateNoteDto {}
