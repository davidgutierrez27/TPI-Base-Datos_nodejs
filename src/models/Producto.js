import mongoose from 'mongoose';

// Definiendo el esquema de la colección de productos
const productoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    descripcion: String,
    categoria: { type: String, required: true },
    precio_actual: { type: Number, required: true },
    disponible: { type: Boolean, default: true } // Campo para baja lógica
});

// Indice compuesto para optimizar busquedas filtradas de productos disponibles
productoSchema.index({ disponible: 1, categoria: 1 });

export const Producto = mongoose.model('Producto', productoSchema);
