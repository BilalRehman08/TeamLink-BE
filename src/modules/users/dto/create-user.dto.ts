import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
   @ApiProperty({
      description: 'User\'s email address',
      example: 'user@example.com',
      format: 'email'
   })
   @IsEmail()
   email: string;

   @ApiProperty({
      description: 'User\'s password',
      example: 'securePassword123',
      minLength: 6
   })
   @IsString()
   @MinLength(6)
   password: string;

   @ApiProperty({
      description: 'User\'s first name',
      example: 'John'
   })
   @IsString()
   firstName: string;

   @ApiProperty({
      description: 'User\'s last name',
      example: 'Doe'
   })
   @IsString()
   lastName: string;
}