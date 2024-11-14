import { Entity, Column, CreateDateColumn, UpdateDateColumn, PrimaryGeneratedColumn } from 'typeorm';

@Entity("users")
export class User {
   @PrimaryGeneratedColumn('uuid')
   id: string;

   @Column({ unique: true })
   email: string;

   @Column({ nullable: true })
   googleId: string;

   @Column()
   firstName: string;

   @Column({ nullable: true })
   lastName: string;

   @Column({ nullable: true })
   picture: string;

   @Column({ nullable: true })
   activeSubscriptionId: string;

   @Column({ nullable: true })
   password: string;

   @Column({ nullable: true })
   lastLoginAt: Date;

   @Column({ nullable: true })
   emailVerifiedAt: Date

   @CreateDateColumn()
   createdAt: Date

   @UpdateDateColumn()
   updatedAt: Date;
}  
