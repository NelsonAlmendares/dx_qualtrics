import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "templates_messages"})
export class MessagesTemplates {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    template: string;
}