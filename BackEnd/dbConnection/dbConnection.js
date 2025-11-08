import mongoose from "mongoose";

const dbConnect = async () => {
    try {
        const db = await mongoose.connect(process.env.MONGODB_URL ); // Support both names
        if(db){
            console.log('Database connected successfully');
        }
        
    } catch (error) {
        console.error('Error during the connection of database..',error);
        process.exit(1)
    }
}

export { dbConnect };