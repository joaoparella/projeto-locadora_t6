import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity('files')
export class FILES {
  @PrimaryColumn()
  ID: string;

  @Column({ length: 255, nullable: true })
  FILENAME: string;

  @Column({ length: 255, nullable: true })
  CONTENTLENGTH: string;

  @Column({ length: 255, nullable: true })
  CONTENTTYPE: string;

  @Column({ length: 255, nullable: true })
  URL: string;
}
