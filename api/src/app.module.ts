import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TareaModule } from './tareas/tarea.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tarea } from './tareas/entities/tarea.entity';
import { Usuario } from './usuarios/entities/usuario.entity';
import { UsuariosModule } from './usuarios/usuarios.module';
import { SensorModule } from './sensor/sensor.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot("mongodb://localhost:27017/DSM43"),
    TypeOrmModule.forRoot({
        name: "conexion-mariadb",
        type: "mariadb",
        host: "localhost",
        port: 3306,
        username: "root",
        password: "1234",
        database: "dsm43",
        entities: [ Tarea ],
        synchronize: true,
        autoLoadEntities: true,
    }),
    TypeOrmModule.forRoot({
        name: "conexion-postgres",
        type: "postgres",
        host: "localhost",
        port: 5435,
        username: "postgres",
        password: "1234",
        database: "empresa",
        entities: [ Usuario ],
        synchronize: true,
        autoLoadEntities: true,
    }),
    TareaModule,
    UsuariosModule,
    SensorModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
