import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { EmpleadosModule } from '../../api/src/empleados/empleados.module';
import { Empleado } from '../../api/src/empleados/entities/empleado.entity';
import { RegistroAsistencia } from '../../api/src/empleados/entities/registro-asistencia.entity';
import { RegistroProduccion } from '../../api/src/empleados/entities/registro-produccion.entity';

@Module({
  imports: [
    // MongoDB
    MongooseModule.forRoot('mongodb://localhost:27017/DSM43'),

    // Postgres para empleados
    TypeOrmModule.forRoot({
      name: 'conexion-postgres',
      type: 'postgres',
      host: 'localhost',
      port: 5435,
      username: 'najimi',
      password: 'pass',
      database: 'empleados',
      entities: [Empleado, RegistroAsistencia, RegistroProduccion],
      synchronize: true,
      autoLoadEntities: true,
    }),
    EmpleadosModule,
  ],
})
export class AppModule {}
