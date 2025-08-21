import mongoose from "mongoose"

const connectDB = async()=>{
    try {
        await mongoose.connect(`${process.env.MONGO_URL}blog`);
        console.log("Successfully connected to mongodb")
    } catch (error) {
        console.error(error.message);
    }   
}

export default connectDB;