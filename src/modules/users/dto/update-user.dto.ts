import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class UpdateUserDto {
   @ApiProperty({
      description: 'User\'s email address',
      example: 'user@example.com',
      format: 'email',
      required: false
   })
   @IsEmail()
   @IsOptional()
   email?: string;

   @ApiProperty({
      description: 'User\'s password',
      example: 'newSecurePassword123',
      minLength: 6,
      required: false
   })
   @IsString()
   @MinLength(6)
   @IsOptional()
   password?: string;

   @ApiProperty({
      description: 'User\'s first name',
      example: 'John',
      required: false
   })
   @IsString()
   @IsOptional()
   firstName?: string;

   @ApiProperty({
      description: 'User\'s last name',
      example: 'Doe',
      required: false
   })
   @IsString()
   @IsOptional()
   lastName?: string;

   @ApiProperty({
      description: 'User\'s profile picture URL',
      example: 'https://example.com/avatar.jpg',
      format: 'uri',
      required: false
   })
   @IsString()
   @IsOptional()
   picture?: string;
}