import { Producto } from '../models/Producto.js';

// Crear un nuevo producto
export async function crearProducto(datos) {
    const nuevoProducto = new Producto(datos);
    return await nuevoProducto.save();
}

// Obtener productos activos
export async function obtenerProductosActivos() {
    return await Producto.find({ disponible: true });
}

// Obtener todos los productos
export async function obtenerTodosLosProductos() {
    return await Producto.find({});
}

// Actualizar precio de un producto
export async function actualizarPrecio(id, nuevoPrecio) {
    return await Producto.findByIdAndUpdate(
        id,
        { precio_actual: nuevoPrecio },
        { returnDocument: 'after' }
    );
}

// Aplicar baja lógica a un producto
export async function aplicarBajaLogica(id) {
    return await Producto.findByIdAndUpdate(
        id,
        { disponible: false },
        { returnDocument: 'after' }
    );
}

// Obtener productos inactivos (dados de baja)
export async function obtenerProductosInactivos() {
    return await Producto.find({ disponible: false });
}

// Aplicar alta lógica a un producto (reactivar)
export async function aplicarAltaLogica(id) {
    return await Producto.findByIdAndUpdate(
        id,
        { disponible: true },
        { returnDocument: 'after' }
    );
}

/* Obtener indices de la coleccion de productos
export async function obtenerIndices() {
    return await Producto.collection.listIndexes().toArray();
}*/

/* Crear un nuevo indice dinamico
export async function crearIndiceDinamico(definicion, opciones) {
    return await Producto.collection.createIndex(definicion, opciones);
}*/

/* Eliminar un indice por nombre
export async function eliminarIndice(nombreIndice) {
    return await Producto.collection.dropIndex(nombreIndice);
}*/
