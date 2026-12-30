import { Router } from "express";
import {
  listPublicBlogs,
  getPublicBlogBySlug,
  listAdminBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blog.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const blogRouter = Router();
blogRouter.get("/", listPublicBlogs);
blogRouter.get("/:slug", getPublicBlogBySlug);

export const adminBlogRouter = Router();
adminBlogRouter.get("/", requireAdmin, listAdminBlogs);
adminBlogRouter.post("/", requireAdmin, createBlog);
adminBlogRouter.put("/:id", requireAdmin, updateBlog);
adminBlogRouter.delete("/:id", requireAdmin, deleteBlog);
