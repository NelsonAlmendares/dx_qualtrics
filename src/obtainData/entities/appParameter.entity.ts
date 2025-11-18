import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "app_parameter" })
export class AppParameterEntity {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: false })
  key: string;

  @Column({ unique: false})
  value: string;

  @Column()
  type: string;

  @Column()
  comments: string;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
  updatedAt: Date;

}