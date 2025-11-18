import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('MAESTRO_ELOQUA_CONTACTS')
export class MaestroEloquaContacts {
  @PrimaryColumn({ type: 'bigint', name: 'CONTACTID' })
  contactId: number;

  @Column({ type: 'varchar', length: 320, name: 'EMAIL', nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 120, name: 'MOBILEPHONE', nullable: true })
  mobilePhone: string | null;

  @Column({ type: 'varchar', length: 90, name: 'CODIGO_CLIENTE', nullable: true })
  codigoCliente: string | null;

  @CreateDateColumn({ type: 'datetime', name: 'CREATEDAT', nullable: true })
  createdAt: Date | null;

  @UpdateDateColumn({ type: 'datetime', name: 'UPDATEDAT', nullable: true })
  updatedAt: Date | null;

  @Column({ type: 'varchar', length: 250, name: 'NOMBRE', nullable: true })
  nombre: string | null;

  @Column({ type: 'varchar', length: 250, name: 'APELLIDO', nullable: true })
  apellido: string | null;
}
