import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';

export async function conectarDB() {
    //Configurar servidores DNS para resolver correctamente el SRV de MongoDB Atlas en Windows
    dns.setServers(['1.1.1.1', '8.8.8.8']); //Resolver DNS  
    dotenv.config(); //Cargar variables de entorno

    console.log("Intentando conectar a MongoDB Atlas...");
    await mongoose.connect(process.env.MONGO_URI); //Conexion a la base de datos
}

export async function desconectarDB() {
    await mongoose.disconnect(); //Desconexion de la base de datos
    console.log("Conexion cerrada de forma segura.");
}
