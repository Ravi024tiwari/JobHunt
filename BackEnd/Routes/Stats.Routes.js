import express, { Router } from "express"
import { protect,admin } from "../Middleware/authMiddleware.js" //Here its count the protection

import { getDashboardStats } from "../Controllers/StatsController.js"//here we get that dashBoard stats


export const statRouter =Router()

statRouter.get("/stats",protect,admin,getDashboardStats)
