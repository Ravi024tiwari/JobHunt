import express, { Router } from "express"
import { loginUser, logoutUser, registerUser } from "../Controllers/AuthController.js"

const authRoute =Router()


authRoute.post("/register",registerUser)//here he will doing regiteration of user

authRoute.post("/login",loginUser)

authRoute.post("/logout",logoutUser)





export {authRoute}