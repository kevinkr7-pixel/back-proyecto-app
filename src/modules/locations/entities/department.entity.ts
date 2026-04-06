import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CityEntity } from './city.entity';

@Entity({ name: 'departments' })
export class DepartmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'created_at', type: 'varchar', length: 19 })
  createdAt: string;

  @Column({ name: 'updated_at', type: 'varchar', length: 19 })
  updatedAt: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @OneToMany(() => CityEntity, (city) => city.department)
  cities: CityEntity[];
}
