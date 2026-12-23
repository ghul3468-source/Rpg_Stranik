/**
 * Единая ES-модульная точка входа фронтенда.
 * Собирает экспорты логики и декомпозированных подмодулей без перезаписи глобальных объектов.
 */
import * as logic from "./logic/index.js";
import * as adminModules from "./admin/modules/index.js";
import * as mapModules from "./game/map_modules/index.js";
import * as labModules from "./lab/lab_modules/index.js";

export const AppModules = { logic, adminModules, mapModules, labModules };
