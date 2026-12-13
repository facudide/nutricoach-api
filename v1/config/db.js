import mongoose from "mongoose";

let connectionPromise = null;

// Si la conexion se cae, se descarta la promesa para que el proximo pedido reconecte
mongoose.connection.on("disconnected", () => { connectionPromise = null; });

const connectDB = () => {
    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            bufferCommands: false,
            maxPoolSize: 5
        }).then(() => {
            console.log("Conectado a la base de datos");
        }).catch((error) => {
            // Si falla, el proximo pedido vuelve a intentar
            connectionPromise = null;
            throw error;
        });
    }
    return connectionPromise;
};

export default connectDB;
