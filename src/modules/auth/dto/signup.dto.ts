import { IsEmail, IsOptional, IsString } from "class-validator";

export class SignupDto {
   @IsString()
   @IsEmail()
   email: string;

   @IsString()
   password: string;

   @IsString()
   firstName: string;

   @IsString()
   @IsOptional()
   lastName: string;
}