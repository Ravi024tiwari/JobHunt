import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { dbConnect } from "./dbConnection/dbConnection.js";
import { authRoute } from "./Routes/AuthRoutes.js";
import { userRouter } from "./Routes/UserRoutes.js";
import { jobRouter } from "./Routes/JobRoutes.js";
import { companyRouter } from "./Routes/CompanyRoutes.js";
import { applicationRouter } from "./Routes/Application.Routes.js";
import { statRouter } from "./Routes/Stats.Routes.js";
import cookieParser from "cookie-parser";


dotenv.config(); // loads environment variables from .env file

const app =express();//here we make the app

const port =process.env.PORT

app.use(cors({
  origin: process.env.FRONTEND_URL, // Sirf hamare frontend ko allow karega
  credentials: true // Cookies ko allow karne ke liye zaroori
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())

app.use("/api/v1",authRoute)
app.use("/api/v1",userRouter)
app.use('/api/v1',companyRouter)
app.use("/api/v1",jobRouter)
app.use("/api/v1",applicationRouter)// make the router as well
app.use("/api/v1",statRouter)

app.listen(port,(req,res)=>{
    console.log(`Server is listen at the port ${port}`)
    dbConnect();//here we call them 
})

export {app}
