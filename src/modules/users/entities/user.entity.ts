import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class User {
   @PrimaryGeneratedColumn()
   @ApiProperty({ description: 'The unique identifier of the user' })
   id: number;

   @Column({ unique: true })
   @ApiProperty({ description: 'The email address of the user' })
   email: string;

   @Column({ nullable: true })
   @ApiProperty({ description: 'The hashed password of the user' })
   password: string;

   @Column()
   @ApiProperty({ description: 'The first name of the user' })
   firstName: string;

   @Column()
   @ApiProperty({ description: 'The last name of the user' })
   lastName: string;

   @Column({ nullable: true })
   @ApiProperty({ description: 'The URL of the user\'s profile picture' })
   picture: string;

   @CreateDateColumn()
   @ApiProperty({ description: 'The date and time when the user was created' })
   createdAt: Date;

   @UpdateDateColumn()
   @ApiProperty({ description: 'The date and time when the user was last updated' })
   updatedAt: Date;
}