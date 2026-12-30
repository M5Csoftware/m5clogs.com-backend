import { Blog } from "../models/Blog.js";

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function serializeBlog(b) {
  return {
    id: String(b._id),
    _id: String(b._id),
    slug: b.slug,
    category: b.category,
    icon: b.icon || "✈️",
    tag: b.tag,
    title: b.title,
    description: b.description || "",
    metaTitle: b.metaTitle || "",
    metaDescription: b.metaDescription || "",
    readTime: b.readTime || "5 min",
    thumbClass: b.thumbClass || "thumb-featured",
    featured: Boolean(b.featured),
    publishedDate: b.publishedDate || "",
    bannerImage: b.bannerImage || "",
    bannerImageAlt: b.bannerImageAlt || "",
    mobileBannerImage: b.mobileBannerImage || "",
    mobileBannerImageAlt: b.mobileBannerImageAlt || "",
    previewImage: b.previewImage || "",
    previewImageAlt: b.previewImageAlt || "",
    author: {
      name: b.author?.name || "M5C Logistics Team",
      avatarInitials: b.author?.avatarInitials || "M5C",
    },
    content: Array.isArray(b.content) ? b.content : [],
    createdAt: b.createdAt ? new Date(b.createdAt).toISOString() : undefined,
    updatedAt: b.updatedAt ? new Date(b.updatedAt).toISOString() : undefined,
  };
}

export async function listPublicBlogs(_req, res) {
  try {
    const blogs = await Blog.find()
      .sort({ featured: -1, createdAt: -1 })
      .lean();
    res.json({ success: true, data: blogs.map(serializeBlog) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch blogs" });
  }
}

export async function getPublicBlogBySlug(req, res) {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug }).lean();
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    res.json({ success: true, data: serializeBlog(blog) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch blog" });
  }
}

export async function listAdminBlogs(_req, res) {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: blogs.map(serializeBlog) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch blogs" });
  }
}

export async function createBlog(req, res) {
  try {
    const body = req.body || {};
    if (!body?.title?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Title is required" });
    }
    const slug = slugify(body.slug || body.title) || `blog-${Date.now()}`;
    const existing = await Blog.findOne({ slug }).lean();
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const created = await Blog.create({
      slug: finalSlug,
      category: body.category || "guides",
      icon: body.icon || "✈️",
      tag: body.tag || "Export Guides",
      title: body.title.trim(),
      description: body.description || "",
      metaTitle: body.metaTitle || "",
      metaDescription: body.metaDescription || "",
      readTime: body.readTime || "5 min",
      thumbClass: body.thumbClass || "thumb-featured",
      featured: Boolean(body.featured),
      publishedDate:
        body.publishedDate ||
        new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      bannerImage: body.bannerImage || "",
      bannerImageAlt: body.bannerImageAlt || "",
      mobileBannerImage: body.mobileBannerImage || "",
      mobileBannerImageAlt: body.mobileBannerImageAlt || "",
      previewImage: body.previewImage || "",
      previewImageAlt: body.previewImageAlt || "",
      author: {
        name: body.author?.name || "M5C Logistics Team",
        avatarInitials: body.author?.avatarInitials || "M5C",
      },
      content: Array.isArray(body.content) ? body.content : [],
    });

    res.status(201).json({ success: true, data: serializeBlog(created) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to create blog" });
  }
}

export async function updateBlog(req, res) {
  try {
    const body = req.body || {};
    if (!body?.title?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Title is required" });
    }
    const slug = slugify(body.slug || body.title) || `blog-${Date.now()}`;
    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          slug,
          category: body.category || "guides",
          icon: body.icon || "✈️",
          tag: body.tag || "Export Guides",
          title: body.title.trim(),
          description: body.description || "",
          metaTitle: body.metaTitle || "",
          metaDescription: body.metaDescription || "",
          readTime: body.readTime || "5 min",
          thumbClass: body.thumbClass || "thumb-featured",
          featured: Boolean(body.featured),
          publishedDate: body.publishedDate || "",
          bannerImage: body.bannerImage || "",
          bannerImageAlt: body.bannerImageAlt || "",
          mobileBannerImage: body.mobileBannerImage || "",
          mobileBannerImageAlt: body.mobileBannerImageAlt || "",
          previewImage: body.previewImage || "",
          previewImageAlt: body.previewImageAlt || "",
          author: {
            name: body.author?.name || "M5C Logistics Team",
            avatarInitials: body.author?.avatarInitials || "M5C",
          },
          content: Array.isArray(body.content) ? body.content : [],
        },
      },
      { new: true },
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    res.json({ success: true, data: serializeBlog(updated) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to update blog" });
  }
}

export async function deleteBlog(req, res) {
  try {
    const deleted = await Blog.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to delete blog" });
  }
}
