import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
   @IsEmail()
   @ApiProperty({ example: 'user@example.com', description: 'The email of the user' })
   email: string;

   @IsString()
   @MinLength(6)
   @ApiProperty({ example: 'password123', description: 'The password of the user' })
   password: string;

   @IsString()
   @ApiProperty({ example: 'John', description: 'The first name of the user' })
   firstName: string;

   @IsString()
   @ApiProperty({ example: 'Doe', description: 'The last name of the user' })
   lastName: string;
}