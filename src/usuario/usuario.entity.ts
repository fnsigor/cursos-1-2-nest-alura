import { Exclude } from 'class-transformer'
import { Entity, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, PrimaryGeneratedColumn } from 'typeorm'


@Entity({ name: 'usuarios' })
export class UsuarioEntity {

  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ name: 'nome', length: 100, nullable: false })
  nome: string

  @Column({ name: 'email', length: 70, nullable: false, })
  email: string

  @Exclude()//O exclude (precisa ser configuraod no app module) faz com que a prop não seja retornada num get
  @Column({ name: 'senha', length: 255, nullable: false, })
  senha: string


  @CreateDateColumn({ name: 'created_at' })
  createdAt: string

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: string

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: string
}