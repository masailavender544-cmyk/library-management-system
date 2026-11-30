import { IsString, MinLength, MaxLength } from 'class-validator';

export class CreateGenreDto {
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name: string;

  @IsString()
  @MaxLength(300)
  description: string;
}
