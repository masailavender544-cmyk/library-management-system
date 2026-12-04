import { IsNotEmpty, IsString } from 'class-validator';

export class CreateGenreDto {
  @IsString()
  name!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;
}