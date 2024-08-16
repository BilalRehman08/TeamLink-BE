import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
   @IsEmail()
   @IsOptional()
   @ApiPropertyOptional({ description: 'The email address of the user' })
   email?: string;

   @IsString()
   @MinLength(6)
   @IsOptional()
   @ApiPropertyOptional({ description: 'The password of the user' })
   password?: string;

   @IsString()
   @IsOptional()
   @ApiPropertyOptional({ description: 'The first name of the user' })
   firstName?: string;

   @IsString()
   @IsOptional()
   @ApiPropertyOptional({ description: 'The last name of the user' })
   lastName?: string;

   @IsString()
   @IsOptional()
   @ApiPropertyOptional({ description: 'The URL of the user\'s profile picture' })
   picture?: string;
}