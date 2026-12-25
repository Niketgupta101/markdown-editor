import { IsInt, IsPositive, Min } from "class-validator";

// in pixels of the uploaded image, from its top-left corner
export class CropDto {
  @IsInt()
  @Min(0)
  x: number;

  @IsInt()
  @Min(0)
  y: number;

  @IsInt()
  @IsPositive()
  width: number;

  @IsInt()
  @IsPositive()
  height: number;
}
