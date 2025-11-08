import express, { Router } from "express"
import { protect,admin } from "../Middleware/authMiddleware.js"
import upload from "../Middleware/uploadMiddleware.js"
import { createCompany, deleteCompany, getAllCompanies, getCompanyById, updateCompany } from "../Controllers/CompanyControllers.js"


const companyRouter =Router()

companyRouter.post("/create-company",protect,admin,upload.single('companyLogo'),createCompany)
companyRouter.get("/get-all-companies",protect,admin,getAllCompanies)
companyRouter.get("/singleCompany/:id",protect,admin,getCompanyById)
companyRouter.put("/updateCompany/:id",protect,admin,upload.single('companyLogo'),updateCompany)
companyRouter.delete("/deleteCompany/:id",protect,admin,deleteCompany)


export {companyRouter}