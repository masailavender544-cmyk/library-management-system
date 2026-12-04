import { ArrayNotEmpty, IsArray, IsInt } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  bookIds!: number[];
}