import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EmpleadosService } from '../../api/src/empleados/empleados.service';
import { CreateEmpleado } from '../../api/src/empleados/dto/create-empleado.dto';
import { Area } from '../../api/src/empleados/enum/area.enum';
import { Turno } from '../../api/src/empleados/enum/turno.enum';

function getCantidadFromArgs(): number {
  const arg = process.argv[2];
  const n = parseInt(arg ?? '0', 10);
  return Number.isNaN(n) || n <= 0 ? 10 : n; // por defecto 10
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'error', 'warn'],
  });

  try {
    const empleadosService = app.get(EmpleadosService);
    const cantidad = getCantidadFromArgs();

    console.log(`Generando ${cantidad} empleados automáticos...`);

    const areas = Object.values(Area);
    const turnos = Object.values(Turno);

    for (let i = 1; i <= cantidad; i++) {
      const data: CreateEmpleado = {
        nombre: `Empleado ${i}`,
        apellido_p: `Auto${i}`,
        apellido_m: `Gen${i}`,
        area: areas[(i - 1) % areas.length] as Area,
        turno: turnos[(i - 1) % turnos.length] as Turno,
        salarioDiario: 500 + i * 10,
        activo: true,
        produccion: [],
        asistencia: [],
      };

      await empleadosService.createEmpleado(data);
    }

    console.log('Seed de empleados completado.');
  } catch (error) {
    console.error('Error ejecutando seed de empleados:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
