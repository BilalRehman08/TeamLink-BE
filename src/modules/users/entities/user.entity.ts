import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class User {
   @ApiProperty()
   @PrimaryGeneratedColumn()
   id: number;

   @ApiProperty()
   @Column({ unique: true })
   email: string;

   @ApiProperty()
   @Column({ nullable: true })
   password: string;

   @ApiProperty()
   @Column()
   firstName: string;

   @ApiProperty()
   @Column()
   lastName: string;

   @ApiProperty()
   @Column({ nullable: true })
   picture: string;

   @ApiProperty()
   @CreateDateColumn()
   createdAt: Date;

   @ApiProperty()
   @UpdateDateColumn()
   updatedAt: Date;
}