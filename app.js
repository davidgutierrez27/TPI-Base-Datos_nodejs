import readline from 'readline/promises'; // Lector de consola
import { stdin as input, stdout as output } from 'process'; // Entrada y salida estandar
import { conectarDB, desconectarDB } from './src/config/db.js'; // Conexion a la base de datos
import * as productoService from './src/services/productoService.js'; // Capa de servicio de productos
import * as validators from './src/utils/validators.js'; // Capa de validacion de datos

// Funcion para formatear precios en moneda local ($ ARS)
function formatearPrecio(precio) {
    if (precio === undefined || precio === null) return "$ 0,00";
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(precio);
}

// =========================================================================
// METODOS Y FUNCIONES EXTERNAS REUTILIZABLES (LISTADO Y OPERACIONES)
// =========================================================================

// 1. Mostrar productos activos
export async function verProductosActivos() {
    try {
        const activos = await productoService.obtenerProductosActivos();
        console.log("\n--- [PRODUCTOS ACTIVOS] ---");
        if (activos.length === 0) {
            console.log("No hay productos activos disponibles en el catalogo.");
        } else {
            console.log(`Se encontraron ${activos.length} productos activos:`);
            activos.forEach(p => {
                console.log(`ID: ${p._id} | Nombre: ${p.nombre} | Precio: ${formatearPrecio(p.precio_actual)} | Cat: ${p.categoria}`);
            });
        }
        return activos;
    } catch (err) {
        console.error(`\nError al leer productos activos: ${err.message}`);
        return [];
    }
}

// 2. Mostrar productos inactivos (dados de baja)
export async function verProductosInactivos() {
    try {
        const inactivos = await productoService.obtenerProductosInactivos();
        console.log("\n--- [PRODUCTOS INACTIVOS (DADOS DE BAJA)] ---");
        if (inactivos.length === 0) {
            console.log("No hay productos inactivos en el catalogo.");
        } else {
            console.log(`Se encontraron ${inactivos.length} productos inactivos:`);
            inactivos.forEach(p => {
                console.log(`ID: ${p._id} | Nombre: ${p.nombre} | Precio: ${formatearPrecio(p.precio_actual)} | Cat: ${p.categoria}`);
            });
        }
        return inactivos;
    } catch (err) {
        console.error(`\nError al leer productos inactivos: ${err.message}`);
        return [];
    }
}

// 3. Mostrar todos los productos (activos e inactivos)
export async function verTodosProductos() {
    try {
        const todos = await productoService.obtenerTodosLosProductos();
        console.log("\n--- [CATALOGO COMPLETO DE PRODUCTOS (TODOS)] ---");
        if (todos.length === 0) {
            console.log("La base de datos esta vacia.");
        } else {
            console.log(`Se encontraron ${todos.length} productos en total:`);
            todos.forEach(p => {
                const estado = p.disponible ? "ACTIVO" : "DE BAJA (Inactivo)";
                console.log(`ID: ${p._id} | [${estado}] | Nombre: ${p.nombre} | Precio: ${formatearPrecio(p.precio_actual)} | Cat: ${p.categoria}`);
            });
        }
        return todos;
    } catch (err) {
        console.error(`\nError al leer todos los productos: ${err.message}`);
        return [];
    }
}

// 4. Crear un producto
export async function crearProducto(rl) {
    console.log("\n--- [CREAR NUEVO PRODUCTO] ---");
    try {
        const nombreInput = await rl.question("Nombre del producto: ");
        const nombre = validators.validarTextoRequerido(nombreInput, "Nombre");

        const descripcion = (await rl.question("Descripcion (opcional): ")).trim();

        const categoriaInput = await rl.question("Categoria: ");
        const categoria = validators.validarTextoRequerido(categoriaInput, "Categoria");

        const precioInput = await rl.question("Precio actual ($): ");
        const precio_actual = validators.validarPrecio(precioInput);

        if (precio_actual === null) {
            throw new Error("El precio es requerido al crear un producto.");
        }

        const productoCreado = await productoService.crearProducto({
            nombre,
            descripcion,
            categoria,
            precio_actual
        });

        console.log(`\nProducto creado exitosamente! ID: ${productoCreado._id}`);
    } catch (err) {
        console.error(`\nError de validacion/creacion: ${err.message}`);
    }
}

// 5. Actualizar el precio de un producto
export async function actualizarPrecio(rl) {
    console.log("\n--- [ACTUALIZAR PRECIO DE PRODUCTO] ---");
    
    // Reutilizamos la funcion de ver activos para facilitarle la busqueda del ID al usuario
    const activos = await verProductosActivos();
    if (activos.length === 0) return;

    try {
        const idInput = await rl.question("\nIngrese el ID del producto a actualizar: ");
        const id = validators.validarId(idInput);

        const precioInput = await rl.question("Ingrese el nuevo precio ($), o presione Enter para dejar vacio (sin modificar): ");
        const nuevoPrecio = validators.validarPrecio(precioInput);

        if (nuevoPrecio === null) {
            console.log("\nOperacion cancelada. El precio no fue modificado.");
            return;
        }

        const resultado = await productoService.actualizarPrecio(id, nuevoPrecio);
        if (!resultado) {
            console.log(`   No se encontro ningun producto con el ID especificado.`);
        } else {
            console.log(`\nPrecio actualizado con exito para '${resultado.nombre}'.`);
            console.log(`Nuevo precio: ${formatearPrecio(resultado.precio_actual)}`);
        }
    } catch (err) {
        console.error(`\nError de validacion/actualizacion: ${err.message}`);
    }
}

// 6. Eliminar (baja logica) un producto
export async function darDeBajaLogica(rl) {
    console.log("\n--- [DAR DE BAJA LOGICA (DESACTIVAR)] ---");
    
    // Reutilizamos la funcion de ver activos para seleccionar cual dar de baja
    const activos = await verProductosActivos();
    if (activos.length === 0) return;

    try {
        const idInput = await rl.question("\nIngrese el ID del producto a dar de baja: ");
        const id = validators.validarId(idInput);

        const resultado = await productoService.aplicarBajaLogica(id);
        if (!resultado) {
            console.log(`   No se encontro ningun producto con el ID especificado.`);
        } else {
            console.log(`\nProducto '${resultado.nombre}' dado de baja exitosamente.`);
            console.log(`Estado disponible: ${resultado.disponible}`);
        }
    } catch (err) {
        console.error(`\nError de validacion/baja: ${err.message}`);
    }
}

// 7. Exponer / Reactivar (alta logica) un producto
export async function darDeAltaLogica(rl) {
    console.log("\n--- [DAR DE ALTA LOGICA (REACTIVAR / EXPONER)] ---");
    
    // Reutilizamos la funcion de ver inactivos para seleccionar cual reactivar
    const inactivos = await verProductosInactivos();
    if (inactivos.length === 0) return;

    try {
        const idInput = await rl.question("\nIngrese el ID del producto a dar de alta (reactivar): ");
        const id = validators.validarId(idInput);

        const resultado = await productoService.aplicarAltaLogica(id);
        if (!resultado) {
            console.log(`   No se encontro ningun producto con el ID especificado.`);
        } else {
            console.log(`\nProducto '${resultado.nombre}' reactivado (alta logica) exitosamente.`);
            console.log(`Estado disponible: ${resultado.disponible}`);
        }
    } catch (err) {
        console.error(`\nError de validacion/alta: ${err.message}`);
    }
}

// =========================================================================
// SUBMENUS Y MENUS DE NAVEGACION
// =========================================================================

// Submenu para ver el catalogo
async function menuCatalogo(rl) {
    let volver = false;
    while (!volver) {
        console.log("\n---------------------------------------------");
        console.log("            SUBMENU: VER CATALOGO            ");
        console.log("---------------------------------------------");
        console.log("1. Ver productos activos");
        console.log("2. Ver productos inactivos (dados de baja)");
        console.log("3. Ver todos los productos");
        console.log("4. Volver al menu principal");
        console.log("---------------------------------------------");

        const opcion = (await rl.question("Seleccione una opcion del submenu: ")).trim();
        switch (opcion) {
            case '1':
                await verProductosActivos();
                break;
            case '2':
                await verProductosInactivos();
                break;
            case '3':
                await verTodosProductos();
                break;
            case '4':
                volver = true;
                break;
            default:
                console.log("\nOpcion invalida. Intente de nuevo.");
                break;
        }
    }
}

// Mostrar opciones del menu interactivo en consola
function mostrarOpcionesMenu() {
    console.log("\n=============================================");
    console.log("             MENU PRINCIPAL (CRUD)           ");
    console.log("=============================================");
    console.log("1. Crear nuevo producto");
    console.log("2. Ver catalogo de productos (Submenu)");
    console.log("3. Actualizar precio de un producto");
    console.log("4. Dar de baja logica un producto (Desactivar)");
    console.log("5. Dar de alta logica un producto (Reactivar / Exponer)");
    console.log("6. Salir");
    console.log("=============================================");
}

// =========================================================================
// FUNCION PRINCIPAL (PUNTO DE ENTRADA)
// =========================================================================
async function run() {
    let rl;
    try {
        // Inicializar conexion a Base de Datos
        await conectarDB();

        // Inicializar interfaz readline para lectura de consola
        rl = readline.createInterface({ input, output });

        let continuar = true;
        while (continuar) {
            mostrarOpcionesMenu();
            const opcion = (await rl.question("Seleccione una opcion: ")).trim();

            switch (opcion) {
                case '1':
                    await crearProducto(rl);
                    break;
                case '2':
                    await menuCatalogo(rl);
                    break;
                case '3':
                    await actualizarPrecio(rl);
                    break;
                case '4':
                    await darDeBajaLogica(rl);
                    break;
                case '5':
                    await darDeAltaLogica(rl);
                    break;
                case '6':
                    console.log("\nSaliendo del sistema...");
                    continuar = false;
                    break;
                default:
                    console.log("\nOpcion invalida. Intente de nuevo.");
                    break;
            }
        }

    } catch (error) {
        console.error("\nError critico de ejecucion:", error.message);
    } finally {
        if (rl) {
            rl.close();
        }
        await desconectarDB();
        console.log("\nPrograma finalizado correctamente.");
    }
}

run();