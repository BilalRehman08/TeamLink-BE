import { IsEmail, IsOptional, IsString } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';

export class SignupDto {
   @ApiProperty({
      description: 'User\'s email address',
      example: 'user@example.com',
      format: 'email'
   })
   @IsString()
   @IsEmail()
   email: string;

   @ApiProperty({
      description: 'User\'s password',
      example: 'securePassword123',
      minLength: 6
   })
   @IsString()
   password: string;

   @ApiProperty({
      description: 'User\'s first name',
      example: 'John'
   })
   @IsString()
   firstName: string;

   @ApiProperty({
      description: 'User\'s last name',
      example: 'Doe',
      required: false
   })
   @IsString()
   @IsOptional()
   lastName: string;
}