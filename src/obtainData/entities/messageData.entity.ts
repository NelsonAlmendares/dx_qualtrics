import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "logger_sms" })
export class MessageDataEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'json', nullable: true })
    data: any;

    @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
    createdAt: Date;

    @Column({ type: 'int', default: 0 })
    state: number;
}
