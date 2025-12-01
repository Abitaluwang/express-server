import { Request, Response } from "express";
import { User } from "../models/user";
import { AppError } from "../middlewares/error.middleware";
import { catchAsync } from "../utils/catchAsync";
import { AuthenticatedRequest } from "../types/express";

export class AuthController {
  // ✅ Register new user
  public createUser = catchAsync(async (req: Request, res: Response) => {
const { firstname, lastname, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) throw new AppError("User already exists", 400);

const user = await User.create({
  firstName: firstname, // map lowercase to schema
  lastName: lastname,   // map lowercase to schema
  email,
  password
});    const token = user.generateAuthToken();

    res.status(201).json({
      status: "success",
      token,
      data: { user },
    });
  });

  // ✅ Login existing user
  public login = catchAsync(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = user.generateAuthToken();

    res.status(200).json({
      status: "success",
      token,
      data: { user },
    });
  });

  // ✅ Get current user details
  public getMe = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError("User not authenticated", 401);

    const user = await User.findById(req.user._id).select("-password");
    if (!user) throw new AppError("User not found", 404);

    res.status(200).json({
      status: "success",
      data: { user },
    });
  });

  // ✅ Update password
  public updatePassword = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError("User not authenticated", 401);

    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");
    if (!user) throw new AppError("User not found", 404);

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) throw new AppError("Your current password is incorrect", 401);

    user.password = newPassword;
    await user.save();

    const token = user.generateAuthToken();

    res.status(200).json({
      status: "success",
      token,
      message: "Password updated successfully",
    });
  });
}
