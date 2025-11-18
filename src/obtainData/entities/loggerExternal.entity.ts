import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "qualtrics_logger_external" })
export class QualtricsLoggerExternalEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "varchar", length: "2024" })
    request_url: string;

    @Column({ type: "json" })
    request_header: string;

    @Column({ type: "json" })
    request_body: string;

    @Column({ type: "json" })
    response_external: string;

    @Column({ type: "json" })
    qualtrics_data: string;

    @Column({ nullable: true })
    status_code: string;

    @Column({ nullable: true })
    internal_status: string;

    @Column({ nullable: true })
    key_to_sync: string;

    @Column({ default: 0 })
    entregado: number;

    @Column()
    tipo_envio: string;

    @Column({ default: "CREATED" })
    status: string;

    @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
    createdAt: Date;

    @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
    updatedAt: Date;

    @Column()
    existe: boolean;

    @Column()
    numero_correcto: boolean
}