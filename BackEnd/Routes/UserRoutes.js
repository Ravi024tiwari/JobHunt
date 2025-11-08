import { Router } from "express"
import { protect ,admin} from "../Middleware/authMiddleware.js"
import { deleteUser, getAllUsers, getMyProfile, updateMyProfile } from "../Controllers/userController.js"
import upload from "../Middleware/uploadMiddleware.js"

const userRouter =Router()

userRouter.get("/get-profile",protect,getMyProfile)
userRouter.put("/update-profile",protect,upload.single('profilePicture'),updateMyProfile)

// ROUTES OF ADMIN
userRouter.get("/get-all-user",protect,admin,getAllUsers) //its check if the logged in user.role=="admin "

userRouter.delete("/delete-user/:id",protect,admin,deleteUser)


export {userRouter}