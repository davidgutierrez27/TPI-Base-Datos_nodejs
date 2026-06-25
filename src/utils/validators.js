import mongoose from 'mongoose';

// Validar que el precio sea un número válido y mayor a cero
export function validarPrecio(precioStr) {
    if (precioStr.trim() === "") {
        return null; // Si no se ingresa un precio, se deja como null
    }
    const precio = parseFloat(precioStr);
    if (isNaN(precio) || precio <= 0) {
        throw new Error("El precio debe ser un número válido o puede estar vacío.");
    }
    return precio;
}

// Validar que el ID sea un formato de ObjectId válido
export function validarId(id) {
    if (!id || !mongoose.Types.ObjectId.isValid(id.trim())) {
        throw new Error("El formato del ID de producto no es válido.");
    }
    return id.trim();
}

// Validar que el texto sea requerido y no esté vacío
export function validarTextoRequerido(texto, nombreCampo) {
    if (!texto || texto.trim().length === 0) {
        throw new Error(`El campo '${nombreCampo}' es requerido y no puede estar vacío.`);
    }
    return texto.trim();
}
