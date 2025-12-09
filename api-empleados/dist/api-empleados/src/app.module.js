"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const mongoose_1 = require("@nestjs/mongoose");
const empleados_module_1 = require("../../api/src/empleados/empleados.module");
const empleado_entity_1 = require("../../api/src/empleados/entities/empleado.entity");
const registro_asistencia_entity_1 = require("../../api/src/empleados/entities/registro-asistencia.entity");
const registro_produccion_entity_1 = require("../../api/src/empleados/entities/registro-produccion.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forRoot('mongodb://localhost:27017/DSM43'),
            typeorm_1.TypeOrmModule.forRoot({
                name: 'conexion-postgres',
                type: 'postgres',
                host: 'localhost',
                port: 5435,
                username: 'postgres',
                password: '1234',
                database: 'empresa',
                entities: [empleado_entity_1.Empleado, registro_asistencia_entity_1.RegistroAsistencia, registro_produccion_entity_1.RegistroProduccion],
                synchronize: true,
                autoLoadEntities: true,
            }),
            empleados_module_1.EmpleadosModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map