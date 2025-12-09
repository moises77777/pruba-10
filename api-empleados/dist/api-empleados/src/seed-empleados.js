"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const empleados_service_1 = require("../../api/src/empleados/empleados.service");
const area_enum_1 = require("../../api/src/empleados/enum/area.enum");
const turno_enum_1 = require("../../api/src/empleados/enum/turno.enum");
function getCantidadFromArgs() {
    const arg = process.argv[2];
    const n = parseInt(arg ?? '0', 10);
    return Number.isNaN(n) || n <= 0 ? 10 : n;
}
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule, {
        logger: ['log', 'error', 'warn'],
    });
    try {
        const empleadosService = app.get(empleados_service_1.EmpleadosService);
        const cantidad = getCantidadFromArgs();
        console.log(`Generando ${cantidad} empleados automáticos...`);
        const areas = Object.values(area_enum_1.Area);
        const turnos = Object.values(turno_enum_1.Turno);
        for (let i = 1; i <= cantidad; i++) {
            const data = {
                nombre: `Empleado ${i}`,
                apellido_p: `Auto${i}`,
                apellido_m: `Gen${i}`,
                area: areas[(i - 1) % areas.length],
                turno: turnos[(i - 1) % turnos.length],
                salarioDiario: 500 + i * 10,
                activo: true,
                produccion: [],
                asistencia: [],
            };
            await empleadosService.createEmpleado(data);
        }
        console.log('Seed de empleados completado.');
    }
    catch (error) {
        console.error('Error ejecutando seed de empleados:', error);
    }
    finally {
        await app.close();
    }
}
bootstrap();
//# sourceMappingURL=seed-empleados.js.map