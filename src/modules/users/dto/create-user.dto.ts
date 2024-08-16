import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
   @IsEmail()
   @ApiProperty({ description: 'The email address of the user' })
   email: string;

   @IsString()
   @MinLength(6)
   @ApiProperty({ description: 'The password of the user' })
   password: string;

   @IsString()
   @ApiProperty({ description: 'The first name of the user' })
   firstName: string;

   @IsString()
   @ApiProperty({ description: 'The last name of the user' })
   lastName: string;
}