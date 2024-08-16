import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class UpdateUserDto {
   @ApiProperty()
   @IsEmail()
   @IsOptional()
   email?: string;

   @ApiProperty()
   @IsString()
   @MinLength(6)
   @IsOptional()
   password?: string;

   @ApiProperty()
   @IsString()
   @IsOptional()
   firstName?: string;

   @ApiProperty()
   @IsString()
   @IsOptional()
   lastName?: string;

   @ApiProperty()
   @IsString()
   @IsOptional()
   picture?: string;
}