import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookDto {
  @IsString()
  title!: string;

  @IsString()
  author!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  isbn!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalCopies!: number;

  @Type(() => Number)
  @IsInt()
  genreId!: number;
}